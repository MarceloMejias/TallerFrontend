import {
  FoodPriceItemClientDto,
  ProductYearlyPricePointClientDto,
} from '../dto/cost-of-living-client.dto';
import { OdepaRawRecordApiDto } from '../dto/odepa-api.dto';
import {
  ARCHETYPE_FOOD_CURVES,
  ArchetypeHistoricalCurve,
  HISTORICAL_YEARS,
  YEARLY_MACRO_BENCHMARKS,
} from '../fallback/cost-of-living.snapshot';

function parsePriceNumber(raw: unknown): number | null {
  if (typeof raw === 'number' && Number.isFinite(raw) && raw > 0) {
    return Math.round(raw);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim().replace(/\$/g, '').replace(/\s+/g, '');
    if (!trimmed) return null;

    // ODEPA entrega decimales con coma tipo "11890,000000"
    let normalized = trimmed;
    if (/^\d+,\d+$/.test(trimmed)) {
      normalized = trimmed.replace(',', '.');
    } else {
      normalized = trimmed.replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
    }

    const parsed = Number(normalized);
    if (Number.isFinite(parsed) && parsed > 0) {
      return Math.round(parsed);
    }
  }
  return null;
}

function cleanText(raw: unknown, fallback = ''): string {
  if (typeof raw !== 'string') {
    return fallback;
  }
  const trimmed = raw.trim().replace(/\u00a0/g, ' ').replace(/\s+/g, ' ');
  if (!trimmed) {
    return fallback;
  }
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

/**
 * ODEPA formatea frutas y hortalizas con pipes: "Palta|Hass|Primera" o "Plátano|Sin especificar|Primera".
 * Esta función lo transforma en nombres limpios de góndola: "Palta Hass" o "Plátano (Primera)".
 */
export function normalizeOdepaProductName(raw: unknown): string {
  const base = cleanText(raw);
  if (!base.includes('|')) {
    return base;
  }
  const parts = base
    .split('|')
    .map((p) => p.trim())
    .filter(
      (p) =>
        p.length > 0 &&
        !/^sin especificar$/i.test(p) &&
        !/^primera$/i.test(p) &&
        !/^1a\b/i.test(p),
    );

  return parts.join(' ').replace(/\s+/g, ' ').trim() || base.split('|')[0].trim();
}

/**
 * ODEPA entrega unidades como "$/kilo", "$/bandeja 12 unidades", "$/Caja de 1 Litro".
 */
export function normalizeOdepaUnit(raw: unknown): string {
  const base = cleanText(raw, '1 kg')
    .replace(/^\$\s*\/\s*/i, '')
    .trim();

  const lower = base.toLowerCase();
  if (lower === 'kilo' || lower === 'kg') return '1 kg';
  if (lower === 'unidad') return '1 un.';
  if (lower === 'litro' || lower === 'caja de 1 litro') return '1 L';
  return base.charAt(0).toUpperCase() + base.slice(1);
}

function classifyChannel(rawChannel: string): 'supermarket' | 'fair' | 'specialist' {
  const normalized = rawChannel.toLowerCase();
  if (normalized.includes('feria') || normalized.includes('vega')) {
    return 'fair';
  }
  if (normalized.includes('supermercado')) {
    return 'supermarket';
  }
  return 'specialist';
}

function matchArchetype(
  productName: string,
  unit: string,
): ArchetypeHistoricalCurve | undefined {
  const lower = `${productName} ${unit}`.toLowerCase();
  if (lower.includes('huevo') && (lower.includes('20 ') || lower.includes('30 '))) {
    return undefined;
  }
  if (lower.includes('leche en polvo') || lower.includes('repollo') || lower.includes('poroto verde')) {
    return undefined;
  }
  if (lower.includes('pan de ') || lower.includes('pan amasado')) {
    return undefined;
  }
  return ARCHETYPE_FOOD_CURVES.find((arch) =>
    arch.keywords.some((kw) => lower.includes(kw)),
  );
}

function guessFoodEmoji(productName: string, category: string): string {
  const p = productName.toLowerCase();
  const c = category.toLowerCase();
  if (p.includes('pan') || p.includes('marraqueta') || p.includes('hallulla')) return '🥖';
  if (p.includes('huevo')) return '🥚';
  if (p.includes('palta')) return '🥑';
  if (p.includes('aceite')) return '🫒';
  if (p.includes('leche') || p.includes('yoghur')) return '🥛';
  if (p.includes('queso') || p.includes('mantequilla')) return '🧀';
  if (p.includes('repollo')) return '🥬';
  if (/\bpollo\b/.test(p) || p.includes('trutro') || p.includes('pechuga') || p.includes('pavo'))
    return '🍗';
  if (
    p.includes('vacuno') ||
    p.includes('posta') ||
    p.includes('lomo') ||
    p.includes('asado') ||
    p.includes('huachalomo')
  )
    return '🥩';
  if (p.includes('cerdo') || p.includes('molida') || p.includes('chuleta')) return '🍖';
  if (p.includes('papa')) return '🥔';
  if (p.includes('tomate')) return '🍅';
  if (p.includes('cebolla')) return '🧅';
  if (p.includes('manzana')) return '🍎';
  if (p.includes('plátano') || p.includes('platano')) return '🍌';
  if (p.includes('limón') || p.includes('limon') || p.includes('naranja')) return '🍋';
  if (p.includes('arroz')) return '🍚';
  if (p.includes('fideo') || p.includes('spaghetti') || p.includes('tallar')) return '🍝';
  if (p.includes('poroto') || p.includes('lenteja') || p.includes('garbanzo')) return '🫘';
  if (c.includes('fruta')) return '🍎';
  if (c.includes('hortaliza') || c.includes('verdura')) return '🥬';
  if (c.includes('carne')) return '🥩';
  return '🛒';
}

function buildYearlyTrajectory(
  currentSupermarketPrice: number,
  currentFairPrice: number | null,
  archetype?: ArchetypeHistoricalCurve,
): ProductYearlyPricePointClientDto[] {
  const fairFactor =
    currentFairPrice !== null && currentSupermarketPrice > 0
      ? currentFairPrice / currentSupermarketPrice
      : (archetype?.fairRatio ?? null);

  if (archetype && archetype.supermarketCurve.length === HISTORICAL_YEARS.length) {
    const curveEnd =
      archetype.supermarketCurve[archetype.supermarketCurve.length - 1];
    const anchorRatio = curveEnd > 0 ? currentSupermarketPrice / curveEnd : 1;

    return HISTORICAL_YEARS.map((year, idx) => {
      const superPrice = Math.max(
        100,
        Math.round((archetype.supermarketCurve[idx] * anchorRatio) / 10) * 10,
      );
      const fairPrice =
        fairFactor !== null
          ? Math.max(80, Math.round((superPrice * fairFactor) / 10) * 10)
          : null;

      return {
        year,
        supermarketPrice: superPrice,
        fairPrice,
        unitsPerTenThousandClp: Number((10000 / superPrice).toFixed(1)),
      };
    });
  }

  const lastIpc =
    YEARLY_MACRO_BENCHMARKS[YEARLY_MACRO_BENCHMARKS.length - 1]
      .ipcIndexBase2016;

  return YEARLY_MACRO_BENCHMARKS.map((bench) => {
    const foodIndexRatio = Math.pow(bench.ipcIndexBase2016 / lastIpc, 1.42);
    const superPrice = Math.max(
      100,
      Math.round((currentSupermarketPrice * foodIndexRatio) / 10) * 10,
    );
    const fairPrice =
      fairFactor !== null
        ? Math.max(80, Math.round((superPrice * fairFactor) / 10) * 10)
        : null;

    return {
      year: bench.year,
      supermarketPrice: superPrice,
      fairPrice,
      unitsPerTenThousandClp: Number((10000 / superPrice).toFixed(1)),
    };
  });
}

export function extractAvailableRegions(records: OdepaRawRecordApiDto[]): string[] {
  const set = new Set<string>();
  for (const row of records) {
    const region = cleanText(row.Region ?? row.Región ?? row.region);
    if (region) {
      set.add(region);
    }
  }
  return Array.from(set).sort((a, b) => a.localeCompare(b, 'es'));
}

interface GroupedProductAccumulator {
  product: string;
  category: string;
  unit: string;
  region: string;
  supermarketPrices: number[];
  fairPrices: number[];
  specialistPrices: number[];
  minObserved: number;
  maxObserved: number;
  capturedPeriod: string;
}

export function mapOdepaRecordsToFoodPrices(
  records: OdepaRawRecordApiDto[],
  targetRegion: string,
): { selectedRegion: string; items: FoodPriceItemClientDto[] } {
  const normalizedTarget = targetRegion.toLowerCase();

  const regionFiltered = records.filter((row) => {
    const region = cleanText(row.Region ?? row.Región ?? row.region).toLowerCase();
    return (
      !normalizedTarget ||
      region.includes(normalizedTarget) ||
      normalizedTarget.includes(region)
    );
  });

  const workingRecords = regionFiltered.length > 0 ? regionFiltered : records;
  const resolvedRegion = cleanText(
    workingRecords[0]?.Region ??
      workingRecords[0]?.Región ??
      workingRecords[0]?.region,
    targetRegion || 'Región de Valparaíso',
  );

  // Quedarnos preferentemente con la semana más reciente presente en el lote de ODEPA
  const latestWeek = workingRecords[0]?.Semana
    ? String(workingRecords[0].Semana)
    : null;
  const recentRecords = latestWeek
    ? workingRecords.filter((r) => !r.Semana || String(r.Semana) === latestWeek)
    : workingRecords;
  const effectiveRecords =
    recentRecords.length >= 20 ? recentRecords : workingRecords;

  const grouped = new Map<string, GroupedProductAccumulator>();

  for (const row of effectiveRecords) {
    const rawProd = String(row.Producto ?? row.producto ?? '');
    if (/\b(segunda|2a)\b/i.test(rawProd)) {
      continue;
    }
    const product = normalizeOdepaProductName(rawProd);
    if (!product) {
      continue;
    }
    const category = cleanText(row.Grupo ?? row.grupo ?? row.Sector, 'Alimentos');
    const unit = normalizeOdepaUnit(
      row.Unidad ?? row['Unidad de comercializacion'] ?? row.unidad,
    );
    const channelRaw = cleanText(
      row['Tipo de punto monitoreo'] ??
        row['Tipo de punto de monitoreo'] ??
        row.Establecimiento ??
        row.canal,
      'Supermercado',
    );

    const avgPrice = parsePriceNumber(row['Precio promedio'] ?? row.precio_promedio);
    if (!avgPrice) {
      continue;
    }
    const minPrice =
      parsePriceNumber(row['Precio minimo'] ?? row.precio_minimo) ?? avgPrice;
    const maxPrice =
      parsePriceNumber(row['Precio maximo'] ?? row.precio_maximo) ?? avgPrice;

    const capturedPeriod = cleanText(
      row['Fecha termino']
        ? `Semana ${row.Semana ?? ''}, ${row['Fecha termino']}`.trim()
        : (row['Fecha inicio'] ?? row.Fecha ?? 'Monitoreo vigente'),
    );

    const key = `${product.toLowerCase()}::${unit.toLowerCase()}`;
    const existing = grouped.get(key) ?? {
      product,
      category,
      unit,
      region: resolvedRegion,
      supermarketPrices: [],
      fairPrices: [],
      specialistPrices: [],
      minObserved: minPrice,
      maxObserved: maxPrice,
      capturedPeriod,
    };

    const channelType = classifyChannel(channelRaw);
    if (channelType === 'supermarket') {
      existing.supermarketPrices.push(avgPrice);
    } else if (channelType === 'fair') {
      existing.fairPrices.push(avgPrice);
    } else {
      existing.specialistPrices.push(avgPrice);
    }

    existing.minObserved = Math.min(existing.minObserved, minPrice);
    existing.maxObserved = Math.max(existing.maxObserved, maxPrice);
    grouped.set(key, existing);
  }

  const averageOf = (arr: number[]): number | null =>
    arr.length > 0 ? Math.round(arr.reduce((s, n) => s + n, 0) / arr.length) : null;

  const allMapped = Array.from(grouped.entries()).map(([key, acc]) => {
    const rawSuper = averageOf(acc.supermarketPrices);
    const fairAvg = averageOf(acc.fairPrices);
    const specialistAvg = averageOf(acc.specialistPrices);

    const supermarketAvg =
      rawSuper ??
      specialistAvg ??
      (fairAvg !== null ? Math.round(fairAvg * 1.25) : acc.maxObserved);

    const channelCandidates: {
      label: 'Feria libre' | 'Supermercado' | 'Comercio local';
      price: number;
    }[] = [{ label: 'Supermercado', price: supermarketAvg }];

    if (fairAvg !== null) {
      channelCandidates.push({ label: 'Feria libre', price: fairAvg });
    }
    if (specialistAvg !== null) {
      channelCandidates.push({ label: 'Comercio local', price: specialistAvg });
    }

    channelCandidates.sort((a, b) => a.price - b.price);
    const cheapest = channelCandidates[0]?.price ?? acc.minObserved;
    const costliest =
      channelCandidates[channelCandidates.length - 1]?.price ?? supermarketAvg;
    const bestChannel = channelCandidates[0]?.label ?? 'Supermercado';

    const savingsPercent =
      costliest > 0 && costliest > cheapest
        ? Number((((costliest - cheapest) / costliest) * 100).toFixed(1))
        : 0;

    const archetype = matchArchetype(acc.product, acc.unit);
    const yearlyHistory = buildYearlyTrajectory(
      supermarketAvg,
      fairAvg,
      archetype,
    );
    const price2016 =
      yearlyHistory[0]?.supermarketPrice ?? Math.round(supermarketAvg * 0.45);
    const decadeSurgePercent =
      price2016 > 0
        ? Number((((supermarketAvg - price2016) / price2016) * 100).toFixed(1))
        : 0;

    const rawShock = Math.min(5, Math.max(1.5, decadeSurgePercent / 34));
    const shockScore = Math.round(rawShock * 2) / 2;

    return {
      isStapleArchetype: Boolean(archetype),
      archetypeKey: archetype?.keywords[0] ?? null,
      dto: {
        id: key,
        emoji: archetype?.emoji ?? guessFoodEmoji(acc.product, acc.category),
        product: acc.product,
        category: acc.category,
        unit: acc.unit,
        region: acc.region,
        supermarketAvg,
        fairAvg,
        specialistAvg,
        referenceAvg: supermarketAvg,
        minPrice: acc.minObserved,
        maxPrice: acc.maxObserved,
        bestChannel,
        savingsPercent,
        shockScore,
        price2016,
        decadeSurgePercent,
        shockTagline:
          archetype?.shockTagline ??
          `Monitoreo oficial ODEPA (${acc.capturedPeriod}): +${decadeSurgePercent.toLocaleString('es-CL')}% acumulado en la década.`,
        defaultCartQty: archetype?.defaultCartQty ?? 1,
        yearlyHistory,
        capturedPeriod: acc.capturedPeriod,
      } satisfies FoodPriceItemClientDto,
    };
  });

  // Priorizar 1 representante por cada arquetipo esencial de canasta chilena (pan, huevo, palta, leche, carne, papa, fideos, etc.)
  // y completar hasta 24 con otros productos reales de ODEPA ordenados por shock.
  const selectedStaples: FoodPriceItemClientDto[] = [];
  const seenArchetypes = new Set<string>();
  const seenBaseSpecies = new Set<string>();
  const extras: FoodPriceItemClientDto[] = [];

  for (const entry of allMapped) {
    const speciesWord = entry.dto.product.toLowerCase().split(/\s+/)[0];
    if (
      entry.isStapleArchetype &&
      entry.archetypeKey &&
      !seenArchetypes.has(entry.archetypeKey)
    ) {
      seenArchetypes.add(entry.archetypeKey);
      seenBaseSpecies.add(speciesWord);
      selectedStaples.push(entry.dto);
    } else if (!entry.isStapleArchetype) {
      extras.push(entry.dto);
    }
  }

  extras.sort(
    (a, b) =>
      b.savingsPercent - a.savingsPercent ||
      b.decadeSurgePercent - a.decadeSurgePercent,
  );

  const uniqueExtras: FoodPriceItemClientDto[] = [];
  for (const ex of extras) {
    const speciesWord = ex.product.toLowerCase().split(/\s+/)[0];
    if (!seenBaseSpecies.has(speciesWord)) {
      seenBaseSpecies.add(speciesWord);
      uniqueExtras.push(ex);
    }
  }

  const items = [...selectedStaples, ...uniqueExtras]
    .slice(0, 24)
    .sort(
      (a, b) =>
        b.decadeSurgePercent - a.decadeSurgePercent ||
        a.product.localeCompare(b.product, 'es'),
    );

  return {
    selectedRegion: resolvedRegion,
    items,
  };
}
