import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import {
  CostOfLivingOverviewClientDto,
  FoodPriceItemClientDto,
  IndicatorDateQuoteClientDto,
  IndicatorHistoryClientDto,
  SourceProbeResultClientDto,
  SourceProbeTarget,
  SourcesCatalogClientDto,
} from './dto/cost-of-living-client.dto';
import {
  MindicadorSeriesApiDto,
  MindicadorSummaryApiDto,
} from './dto/mindicador-api.dto';
import {
  OdepaDatastoreSearchApiDto,
  OdepaPackageSearchApiDto,
  OdepaRawRecordApiDto,
} from './dto/odepa-api.dto';
import {
  FALLBACK_MINDICADOR_SUMMARY,
  FALLBACK_ODEPA_RECORDS,
  HISTORICAL_YEARS,
  ODEPA_RESOURCE_IDS_BY_YEAR,
  YEARLY_MACRO_BENCHMARKS,
  buildFallbackIndicatorSeries,
  buildFallbackSeriesForExactDate,
} from './fallback/cost-of-living.snapshot';
import {
  calibrateYearlyBenchmarks,
  mapIndicatorSeriesToHistory,
  mapSeriesToDateQuote,
  mapSummaryToIndicators,
} from './mapper/indicators.mapper';
import {
  extractAvailableRegions,
  mapOdepaRecordsToFoodPrices,
} from './mapper/odepa-prices.mapper';

const ALLOWED_INDICATOR_CODES = new Set([
  'uf',
  'utm',
  'dolar',
  'euro',
  'ipc',
  'tpm',
]);

const INDICATOR_BASE_URLS = [
  { label: 'Findic.cl (BCCh / INE)', baseUrl: 'https://findic.cl/api' },
  { label: 'Mindicador.cl (BCCh / INE)', baseUrl: 'https://mindicador.cl/api' },
];

const ODEPA_ACTION_BASE = 'https://datos.odepa.gob.cl/api/3/action';
const CACHE_TTL_MS = 10 * 60 * 1000;

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

@Injectable()
export class CostOfLivingService {
  private readonly logger = new Logger(CostOfLivingService.name);
  private readonly requestHeaders = {
    Accept: 'application/json',
    'User-Agent': 'CarritoInflacionCL-BFF/2.0 (UTFSM-TallerFrontend)',
  };

  private summaryCache: CacheEntry<{
    raw: MindicadorSummaryApiDto;
    source: 'live' | 'fallback';
    providerLabel: string;
  }> | null = null;

  private odepaResourceIdCache: CacheEntry<string> | null = null;
  private odepaRecordsCache = new Map<
    string,
    CacheEntry<{ records: OdepaRawRecordApiDto[]; source: 'live' | 'fallback' }>
  >();

  constructor(private readonly httpService: HttpService) {}

  async getOverview(
    region?: string,
    forceRefresh = false,
  ): Promise<CostOfLivingOverviewClientDto> {
    const targetRegion =
      region?.trim() || 'Región de Valparaíso';

    if (forceRefresh) {
      this.clearCaches();
    }

    const [summaryResult, odepaResult] = await Promise.all([
      this.fetchIndicatorsSummary(),
      this.fetchOdepaConsumerRecords(targetRegion),
    ]);

    const indicators = mapSummaryToIndicators(summaryResult.raw);
    const yearlyBenchmarks = calibrateYearlyBenchmarks(summaryResult.raw);
    const availableRegions = extractAvailableRegions(odepaResult.allRegionsSource);
    const { selectedRegion, items: foodPrices } = mapOdepaRecordsToFoodPrices(
      odepaResult.records,
      targetRegion,
    );

    const warnings: string[] = [];
    if (summaryResult.source === 'fallback') {
      warnings.push(
        'Indicadores BCCh/INE servidos desde snapshot resiliente del BFF por timeout en API externa.',
      );
    }
    if (odepaResult.source === 'fallback') {
      warnings.push(
        'Precios ODEPA servidos desde snapshot histórico 2016–2026 del BFF por latencia en portal CKAN.',
      );
    }

    const isDegraded =
      summaryResult.source === 'fallback' || odepaResult.source === 'fallback';

    return {
      selectedRegion,
      availableRegions:
        availableRegions.length > 0
          ? availableRegions
          : extractAvailableRegions(FALLBACK_ODEPA_RECORDS),
      availableYears: HISTORICAL_YEARS,
      indicators,
      yearlyBenchmarks,
      foodPrices,
      status: {
        indicatorsSource: summaryResult.source,
        indicatorsProvider: summaryResult.providerLabel,
        ipcSource: summaryResult.source,
        odepaSource: odepaResult.source,
        isDegraded,
        warnings,
        fetchedAt: new Date().toISOString(),
      },
    };
  }

  async getIndicatorHistory(code: string): Promise<IndicatorHistoryClientDto> {
    const normalized = (code || '').trim().toLowerCase();
    if (!ALLOWED_INDICATOR_CODES.has(normalized)) {
      throw new BadRequestException(
        `Código de indicador no soportado: "${code}".`,
      );
    }

    for (const provider of INDICATOR_BASE_URLS) {
      try {
        const response = await firstValueFrom(
          this.httpService.get<MindicadorSeriesApiDto>(
            `${provider.baseUrl}/${normalized}`,
            {
              headers: this.requestHeaders,
              timeout: 4500,
            },
          ),
        );

        if (
          response.data &&
          Array.isArray(response.data.serie) &&
          response.data.serie.length > 0
        ) {
          return mapIndicatorSeriesToHistory(
            response.data,
            'live',
            provider.label,
          );
        }
      } catch (err) {
        this.logger.warn(
          `Fallo al consultar historial "${normalized}" en ${provider.baseUrl}: ${(err as Error).message}`,
        );
      }
    }

    const fallbackRaw = buildFallbackIndicatorSeries(normalized);
    return mapIndicatorSeriesToHistory(
      fallbackRaw,
      'fallback',
      'Snapshot Resiliente BFF (2016–2026)',
    );
  }

  async getIndicatorByDate(
    code: string,
    isoDate?: string,
  ): Promise<IndicatorDateQuoteClientDto> {
    const normalized = (code || '').trim().toLowerCase();
    if (!ALLOWED_INDICATOR_CODES.has(normalized)) {
      throw new BadRequestException(`Código de indicador inválido: "${code}".`);
    }

    const cleanIso =
      isoDate && /^\d{4}-\d{2}-\d{2}$/.test(isoDate.trim())
        ? isoDate.trim()
        : new Date().toISOString().slice(0, 10);

    const [yyyy, mm, dd] = cleanIso.split('-');
    const ddMmYyyy =
      normalized === 'utm' || normalized === 'ipc'
        ? `01-${mm}-${yyyy}`
        : `${dd}-${mm}-${yyyy}`;

    for (const provider of INDICATOR_BASE_URLS) {
      try {
        const response = await firstValueFrom(
          this.httpService.get<MindicadorSeriesApiDto>(
            `${provider.baseUrl}/${normalized}/${ddMmYyyy}`,
            {
              headers: this.requestHeaders,
              timeout: 4500,
            },
          ),
        );

        if (
          response.data &&
          Array.isArray(response.data.serie) &&
          response.data.serie.length > 0
        ) {
          return mapSeriesToDateQuote(response.data, cleanIso, 'live');
        }
      } catch (err) {
        this.logger.warn(
          `Fallo al consultar "${normalized}" en fecha ${ddMmYyyy} (${provider.baseUrl}): ${(err as Error).message}`,
        );
      }
    }

    const fallbackRaw = buildFallbackSeriesForExactDate(normalized, cleanIso);
    return mapSeriesToDateQuote(fallbackRaw, cleanIso, 'fallback');
  }

  async getFoodPricesByRegion(region?: string): Promise<{
    selectedRegion: string;
    source: 'live' | 'fallback';
    items: FoodPriceItemClientDto[];
  }> {
    const targetRegion = region?.trim() || 'Región de Valparaíso';
    const odepaResult = await this.fetchOdepaConsumerRecords(targetRegion);
    const { selectedRegion, items } = mapOdepaRecordsToFoodPrices(
      odepaResult.records,
      targetRegion,
    );

    return {
      selectedRegion,
      source: odepaResult.source,
      items,
    };
  }

  getSourcesCatalog(): SourcesCatalogClientDto {
    return {
      sources: [
        {
          id: 'odepa-ckan',
          name: 'ODEPA — Precios al Consumidor (Portal Datos Abiertos)',
          institution: 'Oficina de Estudios y Políticas Agrarias (Ministerio de Agricultura)',
          accessType: 'API CKAN Datastore Pública',
          officialPortalUrl: 'https://datos.odepa.gob.cl/dataset/precios-consumidor',
          upstreamExampleUrl:
            'https://datos.odepa.gob.cl/api/3/action/datastore_search?resource_id=9f885df4-afeb-4b75-8bab-9334f79db00f&sort=_id%20desc&limit=5',
          bffRoute: '/api/cost-of-living/sources/probe?target=odepa-datastore',
          description:
            'Monitoreo semanal oficial de precios mínimo, máximo y promedio (con IVA) en supermercados, ferias libres, panaderías y carnicerías de Chile (tablas activas 2008–2026).',
        },
        {
          id: 'bcch-findic-mindicador',
          name: 'Series Banco Central de Chile & INE (vía Findic / Mindicador)',
          institution: 'Banco Central de Chile (BCCh) e Instituto Nacional de Estadísticas (INE)',
          accessType: 'API REST JSON Pública',
          officialPortalUrl: 'https://findic.cl/',
          upstreamExampleUrl: 'https://findic.cl/api/',
          bffRoute: '/api/cost-of-living/sources/probe?target=bcch-summary',
          description:
            'Expone sin API Key las series oficiales del Banco Central (UF diaria, Dólar Observado, UTM, TPM) y la variación mensual del IPC publicada por el INE.',
        },
        {
          id: 'bcn-leychile-dt',
          name: 'Ingreso Mínimo Mensual y Jornada Ordinaria Legal',
          institution: 'Biblioteca del Congreso Nacional (LeyChile) y Dirección del Trabajo (DT)',
          accessType: 'Normativa Legal Oficial (BCN / DT)',
          officialPortalUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21830',
          upstreamExampleUrl: 'https://www.dt.gob.cl/legislacion/1624/w3-article-60141.html',
          bffRoute: '/api/cost-of-living/sources',
          description:
            'El sueldo mínimo en Chile no es una cotización de mercado sino un monto fijado por Ley de la República. Actualmente rige la Ley N° 21.830 ($553.553 desde el 01-05-2026) con jornada ordinaria de 42 horas semanales (Ley N° 21.561 desde el 26-04-2026).',
        },
      ],
      minimumWageAuditTable: YEARLY_MACRO_BENCHMARKS,
      odepaResourcesByYear: ODEPA_RESOURCE_IDS_BY_YEAR,
      dtHourlyFormulaExplanation:
        'Fórmula oficial Dirección del Trabajo (DT): Valor Hora Ordinaria = (Ingreso Mínimo Mensual / 30) × (28 / (Jornada Semanal × 4)). Con $553.553 (Ley 21.830) y 42h semanales (Ley 21.561): ($553.553 / 30) × (28 / 168) = $3.075 por hora ordinaria.',
    };
  }

  async probeExternalSource(options: {
    target: SourceProbeTarget;
    year?: number;
    region?: string;
    code?: string;
    date?: string;
    limit?: number;
  }): Promise<SourceProbeResultClientDto> {
    const startMs = Date.now();
    const safeLimit = Math.min(25, Math.max(1, options.limit ?? 5));
    const targetRegion =
      options.region?.trim() || 'Región de Valparaíso';
    const targetCode = (options.code || 'uf').trim().toLowerCase();
    const safeCode = ALLOWED_INDICATOR_CODES.has(targetCode) ? targetCode : 'uf';

    if (options.target === 'odepa-packages') {
      const upstreamUrl = `${ODEPA_ACTION_BASE}/package_search?q=consumidor&rows=2`;
      try {
        const resp = await firstValueFrom(
          this.httpService.get<OdepaPackageSearchApiDto>(
            `${ODEPA_ACTION_BASE}/package_search`,
            {
              params: { q: 'consumidor', rows: 2 },
              headers: this.requestHeaders,
              timeout: 7000,
            },
          ),
        );
        const pkg = resp.data?.result?.results?.[0];
        return {
          target: 'odepa-packages',
          bffEndpoint: '/api/cost-of-living/sources/probe?target=odepa-packages',
          upstreamUrl,
          sourceMode: 'live',
          httpStatus: resp.status,
          latencyMs: Date.now() - startMs,
          checkedAt: new Date().toISOString(),
          note: `Paquete "${pkg?.title ?? pkg?.name}" descubierto en vivo con ${pkg?.resources?.length ?? 0} recursos anuales CKAN.`,
          rawExternalSample: {
            success: resp.data?.success,
            packageName: pkg?.name,
            resourcesPreview: (pkg?.resources ?? []).slice(0, 6).map((r) => ({
              id: r.id,
              name: r.name,
              format: r.format,
              datastore_active: r.datastore_active,
            })),
          },
          mappedClientSample: ODEPA_RESOURCE_IDS_BY_YEAR.slice(0, 6),
        };
      } catch (err) {
        return {
          target: 'odepa-packages',
          bffEndpoint: '/api/cost-of-living/sources/probe?target=odepa-packages',
          upstreamUrl,
          sourceMode: 'fallback',
          httpStatus: 503,
          latencyMs: Date.now() - startMs,
          checkedAt: new Date().toISOString(),
          note: `Portal CKAN sin respuesta (${(err as Error).message}); mostrando catálogo UUID de respaldo.`,
          rawExternalSample: { success: false, error: (err as Error).message },
          mappedClientSample: ODEPA_RESOURCE_IDS_BY_YEAR,
        };
      }
    }

    if (options.target === 'odepa-datastore') {
      const chosenYear = options.year ?? 2026;
      const resourceEntry =
        ODEPA_RESOURCE_IDS_BY_YEAR.find((r) => r.year === chosenYear) ??
        ODEPA_RESOURCE_IDS_BY_YEAR[0];
      const filtersJson = JSON.stringify({ Region: targetRegion });
      const upstreamUrl = `${ODEPA_ACTION_BASE}/datastore_search?resource_id=${resourceEntry.resourceId}&filters=${encodeURIComponent(filtersJson)}&sort=_id%20desc&limit=${safeLimit}`;

      try {
        const resp = await firstValueFrom(
          this.httpService.get<OdepaDatastoreSearchApiDto>(
            `${ODEPA_ACTION_BASE}/datastore_search`,
            {
              params: {
                resource_id: resourceEntry.resourceId,
                filters: filtersJson,
                sort: '_id desc',
                limit: Math.max(safeLimit, 60),
              },
              headers: this.requestHeaders,
              timeout: 8000,
            },
          ),
        );

        const rawRecords = resp.data?.result?.records ?? [];
        const mapped = mapOdepaRecordsToFoodPrices(rawRecords, targetRegion);

        return {
          target: 'odepa-datastore',
          bffEndpoint: `/api/cost-of-living/sources/probe?target=odepa-datastore&year=${resourceEntry.year}&region=${encodeURIComponent(targetRegion)}&limit=${safeLimit}`,
          upstreamUrl,
          sourceMode: 'live',
          httpStatus: resp.status,
          latencyMs: Date.now() - startMs,
          checkedAt: new Date().toISOString(),
          note: `Consulta CKAN año ${resourceEntry.year} exitosa (${resp.data?.result?.total?.toLocaleString('es-CL') ?? 'N/D'} filas totales en ese recurso). Observa cómo el Mapper limpia pipes "|" y unidades "$/kilo".`,
          rawExternalSample: rawRecords.slice(0, safeLimit),
          mappedClientSample: mapped.items.slice(0, safeLimit).map((i) => ({
            product: i.product,
            unit: i.unit,
            category: i.category,
            supermarketAvg: i.supermarketAvg,
            fairAvg: i.fairAvg,
            bestChannel: i.bestChannel,
            capturedPeriod: i.capturedPeriod,
          })),
        };
      } catch (err) {
        const fallbackSlice = FALLBACK_ODEPA_RECORDS.filter(
          (r) => r.Region === targetRegion,
        ).slice(0, safeLimit);
        const mapped = mapOdepaRecordsToFoodPrices(fallbackSlice, targetRegion);
        return {
          target: 'odepa-datastore',
          bffEndpoint: `/api/cost-of-living/sources/probe?target=odepa-datastore&year=${resourceEntry.year}`,
          upstreamUrl,
          sourceMode: 'fallback',
          httpStatus: 503,
          latencyMs: Date.now() - startMs,
          checkedAt: new Date().toISOString(),
          note: `Excepción controlada en BFF (${(err as Error).message}); respondiendo con snapshot estructurado.`,
          rawExternalSample: fallbackSlice,
          mappedClientSample: mapped.items.slice(0, safeLimit),
        };
      }
    }

    if (options.target === 'bcch-summary') {
      for (const provider of INDICATOR_BASE_URLS) {
        const summaryUrl = provider.baseUrl.includes('findic.cl')
          ? `${provider.baseUrl}/`
          : provider.baseUrl;
        try {
          const resp = await firstValueFrom(
            this.httpService.get<MindicadorSummaryApiDto>(summaryUrl, {
              headers: this.requestHeaders,
              timeout: 5000,
            }),
          );
          if (resp.data?.uf) {
            return {
              target: 'bcch-summary',
              bffEndpoint: '/api/cost-of-living/sources/probe?target=bcch-summary',
              upstreamUrl: summaryUrl,
              sourceMode: 'live',
              httpStatus: resp.status,
              latencyMs: Date.now() - startMs,
              checkedAt: new Date().toISOString(),
              note: `Resumen diario BCCh/INE obtenido en vivo desde ${provider.label}.`,
              rawExternalSample: {
                version: resp.data.version,
                autor: resp.data.autor,
                fecha: resp.data.fecha,
                uf: resp.data.uf,
                dolar: resp.data.dolar,
                utm: resp.data.utm,
                ipc: resp.data.ipc,
              },
              mappedClientSample: mapSummaryToIndicators(resp.data),
            };
          }
        } catch {
          // Intentar siguiente espejo
        }
      }

      return {
        target: 'bcch-summary',
        bffEndpoint: '/api/cost-of-living/sources/probe?target=bcch-summary',
        upstreamUrl: 'https://findic.cl/api/',
        sourceMode: 'fallback',
        httpStatus: 503,
        latencyMs: Date.now() - startMs,
        checkedAt: new Date().toISOString(),
        note: 'Proveedores externos sin respuesta; sirviendo snapshot BCCh en el BFF.',
        rawExternalSample: FALLBACK_MINDICADOR_SUMMARY,
        mappedClientSample: mapSummaryToIndicators(FALLBACK_MINDICADOR_SUMMARY),
      };
    }

    if (options.target === 'bcch-date') {
      const cleanIso =
        options.date && /^\d{4}-\d{2}-\d{2}$/.test(options.date.trim())
          ? options.date.trim()
          : '2018-05-15';
      const [yyyy, mm, dd] = cleanIso.split('-');
      const ddMmYyyy =
        safeCode === 'utm' || safeCode === 'ipc'
          ? `01-${mm}-${yyyy}`
          : `${dd}-${mm}-${yyyy}`;

      for (const provider of INDICATOR_BASE_URLS) {
        const url = `${provider.baseUrl}/${safeCode}/${ddMmYyyy}`;
        try {
          const resp = await firstValueFrom(
            this.httpService.get<MindicadorSeriesApiDto>(url, {
              headers: this.requestHeaders,
              timeout: 5000,
            }),
          );
          if (resp.data?.serie?.length) {
            return {
              target: 'bcch-date',
              bffEndpoint: `/api/cost-of-living/indicators/${safeCode}/by-date?date=${cleanIso}`,
              upstreamUrl: url,
              sourceMode: 'live',
              httpStatus: resp.status,
              latencyMs: Date.now() - startMs,
              checkedAt: new Date().toISOString(),
              note: `Valor exacto por fecha histórica consultado en ${provider.label}.`,
              rawExternalSample: resp.data,
              mappedClientSample: mapSeriesToDateQuote(
                resp.data,
                cleanIso,
                'live',
              ),
            };
          }
        } catch {
          // Intentar siguiente proveedor
        }
      }

      const fallbackRaw = buildFallbackSeriesForExactDate(safeCode, cleanIso);
      return {
        target: 'bcch-date',
        bffEndpoint: `/api/cost-of-living/indicators/${safeCode}/by-date?date=${cleanIso}`,
        upstreamUrl: `https://findic.cl/api/${safeCode}/${ddMmYyyy}`,
        sourceMode: 'fallback',
        httpStatus: 503,
        latencyMs: Date.now() - startMs,
        checkedAt: new Date().toISOString(),
        note: 'Fecha sin cotización hábil o proveedor sin respuesta; usando respaldo BFF.',
        rawExternalSample: fallbackRaw,
        mappedClientSample: mapSeriesToDateQuote(
          fallbackRaw,
          cleanIso,
          'fallback',
        ),
      };
    }

    // Default: 'bcch-indicator' (serie histórica por código)
    for (const provider of INDICATOR_BASE_URLS) {
      const url = `${provider.baseUrl}/${safeCode}`;
      try {
        const resp = await firstValueFrom(
          this.httpService.get<MindicadorSeriesApiDto>(url, {
            headers: this.requestHeaders,
            timeout: 5000,
          }),
        );
        if (resp.data?.serie?.length) {
          const mapped = mapIndicatorSeriesToHistory(
            resp.data,
            'live',
            provider.label,
          );
          return {
            target: 'bcch-indicator',
            bffEndpoint: `/api/cost-of-living/indicators/${safeCode}`,
            upstreamUrl: url,
            sourceMode: 'live',
            httpStatus: resp.status,
            latencyMs: Date.now() - startMs,
            checkedAt: new Date().toISOString(),
            note: `Serie histórica de "${safeCode.toUpperCase()}" obtenida en vivo (${resp.data.serie.length} puntos).`,
            rawExternalSample: {
              ...resp.data,
              serie: resp.data.serie.slice(0, safeLimit),
            },
            mappedClientSample: {
              ...mapped,
              points: mapped.points.slice(0, safeLimit),
            },
          };
        }
      } catch {
        // Siguiente proveedor
      }
    }

    const fallbackRaw = buildFallbackIndicatorSeries(safeCode);
    const mapped = mapIndicatorSeriesToHistory(
      fallbackRaw,
      'fallback',
      'Snapshot Resiliente BFF',
    );
    return {
      target: 'bcch-indicator',
      bffEndpoint: `/api/cost-of-living/indicators/${safeCode}`,
      upstreamUrl: `https://findic.cl/api/${safeCode}`,
      sourceMode: 'fallback',
      httpStatus: 503,
      latencyMs: Date.now() - startMs,
      checkedAt: new Date().toISOString(),
      note: 'Sirviendo serie de respaldo desde el BFF.',
      rawExternalSample: {
        ...fallbackRaw,
        serie: fallbackRaw.serie.slice(0, safeLimit),
      },
      mappedClientSample: {
        ...mapped,
        points: mapped.points.slice(0, safeLimit),
      },
    };
  }

  private clearCaches(): void {
    this.summaryCache = null;
    this.odepaRecordsCache.clear();
  }

  private isFresh<T>(entry: CacheEntry<T> | null | undefined): entry is CacheEntry<T> {
    return Boolean(entry && entry.expiresAt > Date.now());
  }

  private async fetchIndicatorsSummary(): Promise<{
    raw: MindicadorSummaryApiDto;
    source: 'live' | 'fallback';
    providerLabel: string;
  }> {
    if (this.isFresh(this.summaryCache)) {
      return this.summaryCache.data;
    }

    for (const provider of INDICATOR_BASE_URLS) {
      try {
        const summaryUrl = provider.baseUrl.includes('findic.cl')
          ? `${provider.baseUrl}/`
          : provider.baseUrl;
        const response = await firstValueFrom(
          this.httpService.get<MindicadorSummaryApiDto>(summaryUrl, {
            headers: this.requestHeaders,
            timeout: 4500,
          }),
        );

        if (response.data && response.data.uf && response.data.dolar) {
          const result = {
            raw: response.data,
            source: 'live' as const,
            providerLabel: provider.label,
          };
          this.summaryCache = {
            data: result,
            expiresAt: Date.now() + CACHE_TTL_MS,
          };
          return result;
        }
      } catch (err) {
        this.logger.warn(
          `Proveedor ${provider.label} no disponible: ${(err as Error).message}`,
        );
      }
    }

    return {
      raw: FALLBACK_MINDICADOR_SUMMARY,
      source: 'fallback',
      providerLabel: 'Snapshot Resiliente BFF (BCCh)',
    };
  }

  private async resolveOdepaResourceId(): Promise<string | null> {
    if (this.isFresh(this.odepaResourceIdCache)) {
      return this.odepaResourceIdCache.data;
    }

    try {
      const response = await firstValueFrom(
        this.httpService.get<OdepaPackageSearchApiDto>(
          `${ODEPA_ACTION_BASE}/package_search`,
          {
            params: { q: 'consumidor', rows: 5 },
            headers: this.requestHeaders,
            timeout: 6000,
          },
        ),
      );

      const packages = response.data?.result?.results ?? [];
      for (const pkg of packages) {
        const activeResources = (pkg.resources ?? []).filter(
          (res) => res.datastore_active !== false && res.id,
        );
        if (activeResources.length > 0) {
          activeResources.sort((a, b) => {
            const labelA = `${a.name ?? ''} ${a.last_modified ?? ''}`;
            const labelB = `${b.name ?? ''} ${b.last_modified ?? ''}`;
            return labelB.localeCompare(labelA, 'es');
          });
          const chosenId = activeResources[0].id;
          this.odepaResourceIdCache = {
            data: chosenId,
            expiresAt: Date.now() + 60 * 60 * 1000,
          };
          return chosenId;
        }
      }
    } catch (err) {
      this.logger.warn(
        `No fue posible descubrir resource_id CKAN en ODEPA: ${(err as Error).message}`,
      );
    }

    return null;
  }

  private async fetchOdepaConsumerRecords(targetRegion: string): Promise<{
    records: OdepaRawRecordApiDto[];
    allRegionsSource: OdepaRawRecordApiDto[];
    source: 'live' | 'fallback';
  }> {
    const cacheKey = targetRegion.toLowerCase();
    const cached = this.odepaRecordsCache.get(cacheKey);
    if (this.isFresh(cached)) {
      return {
        records: cached.data.records,
        allRegionsSource: FALLBACK_ODEPA_RECORDS,
        source: cached.data.source,
      };
    }

    const resourceId = await this.resolveOdepaResourceId();
    if (resourceId) {
      try {
        const response = await firstValueFrom(
          this.httpService.get<OdepaDatastoreSearchApiDto>(
            `${ODEPA_ACTION_BASE}/datastore_search`,
            {
              params: {
                resource_id: resourceId,
                filters: JSON.stringify({ Region: targetRegion }),
                sort: '_id desc',
                limit: 800,
              },
              headers: this.requestHeaders,
              timeout: 8000,
            },
          ),
        );

        const records = response.data?.result?.records ?? [];
        if (records.length >= 6) {
          this.odepaRecordsCache.set(cacheKey, {
            data: { records, source: 'live' },
            expiresAt: Date.now() + CACHE_TTL_MS,
          });
          return {
            records,
            allRegionsSource: [...records, ...FALLBACK_ODEPA_RECORDS],
            source: 'live',
          };
        }
      } catch (err) {
        this.logger.warn(
          `Consulta datastore_search de ODEPA falló o expiró: ${(err as Error).message}`,
        );
      }
    }

    return {
      records: FALLBACK_ODEPA_RECORDS,
      allRegionsSource: FALLBACK_ODEPA_RECORDS,
      source: 'fallback',
    };
  }
}
