import {
  IndicatorCategory,
  IndicatorClientDto,
  IndicatorDateQuoteClientDto,
  IndicatorHistoryClientDto,
  IndicatorHistoryPointClientDto,
  YearlyMacroBenchmarkClientDto,
} from '../dto/cost-of-living-client.dto';
import {
  MindicadorMetricNodeApiDto,
  MindicadorSeriesApiDto,
  MindicadorSummaryApiDto,
} from '../dto/mindicador-api.dto';
import { YEARLY_MACRO_BENCHMARKS } from '../fallback/cost-of-living.snapshot';

const clpFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const clpIntegerFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

const usdFormatter = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat('es-CL', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MONTHS_ES = [
  'Ene',
  'Feb',
  'Mar',
  'Abr',
  'May',
  'Jun',
  'Jul',
  'Ago',
  'Sep',
  'Oct',
  'Nov',
  'Dic',
];

interface IndicatorDescriptor {
  key: keyof Pick<
    MindicadorSummaryApiDto,
    'uf' | 'utm' | 'dolar' | 'euro' | 'ipc' | 'tpm'
  >;
  shortLabel: string;
  category: IndicatorCategory;
  impactDescription: string;
}

const ORDERED_INDICATORS: IndicatorDescriptor[] = [
  {
    key: 'uf',
    shortLabel: 'UF Hoy',
    category: 'Índice Reajustable',
    impactDescription: 'Termómetro diario del reajuste inflacionario acumulado en Chile.',
  },
  {
    key: 'dolar',
    shortLabel: 'Dólar Obs.',
    category: 'Divisa',
    impactDescription: 'Golpea directo a trigo, aceite, combustibles, plátano y carnes importadas.',
  },
  {
    key: 'utm',
    shortLabel: 'UTM',
    category: 'Índice Reajustable',
    impactDescription: 'Unidad tributaria reajustada mensualmente según el IPC del INE.',
  },
  {
    key: 'ipc',
    shortLabel: 'IPC Mensual',
    category: 'Inflación',
    impactDescription: 'Variación mensual oficial reportada por el INE (promedio general, no solo comida).',
  },
];

export function formatMetricValue(value: number, unit: string, code?: string): string {
  const normalizedUnit = (unit || '').toLowerCase();
  if (normalizedUnit.includes('porcentaje')) {
    const sign = code === 'ipc' && value > 0 ? '+' : '';
    return `${sign}${numberFormatter.format(value)}%`;
  }
  if (normalizedUnit.includes('dólar') || normalizedUnit.includes('dolar')) {
    return usdFormatter.format(value);
  }
  if (code === 'utm') {
    return clpIntegerFormatter.format(Math.round(value));
  }
  return clpFormatter.format(value);
}

export function formatShortDateEs(isoOrDate: string): string {
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoOrDate;
  }
  const day = String(parsed.getUTCDate()).padStart(2, '0');
  const month = MONTHS_ES[parsed.getUTCMonth()] ?? '';
  const year = parsed.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

export function formatMonthYearEs(isoOrDate: string): string {
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) {
    return isoOrDate;
  }
  const month = MONTHS_ES[parsed.getUTCMonth()] ?? '';
  const year = parsed.getUTCFullYear();
  return `${month} ${year}`;
}

export function mapSummaryToIndicators(raw: MindicadorSummaryApiDto): IndicatorClientDto[] {
  const results: IndicatorClientDto[] = [];

  for (const descriptor of ORDERED_INDICATORS) {
    const node: MindicadorMetricNodeApiDto | undefined = raw[descriptor.key];
    if (!node || typeof node.valor !== 'number') {
      continue;
    }

    results.push({
      code: node.codigo || descriptor.key,
      name: node.nombre,
      shortLabel: descriptor.shortLabel,
      category: descriptor.category,
      value: node.valor,
      formattedValue: formatMetricValue(node.valor, node.unidad_medida, descriptor.key),
      unit: node.unidad_medida,
      updatedAt: node.fecha || raw.fecha,
      impactDescription: descriptor.impactDescription,
    });
  }

  return results;
}

export function calibrateYearlyBenchmarks(
  rawSummary: MindicadorSummaryApiDto,
): YearlyMacroBenchmarkClientDto[] {
  const liveUf = rawSummary.uf?.valor;
  const liveUsd = rawSummary.dolar?.valor;

  return YEARLY_MACRO_BENCHMARKS.map((row, idx, arr) => {
    if (idx !== arr.length - 1) {
      return { ...row };
    }
    return {
      ...row,
      ufValue: typeof liveUf === 'number' && liveUf > 0 ? liveUf : row.ufValue,
      usdValue: typeof liveUsd === 'number' && liveUsd > 0 ? liveUsd : row.usdValue,
    };
  });
}

export function computeCompoundInflation(monthlyRatesPercent: number[]): number {
  if (monthlyRatesPercent.length === 0) {
    return 0;
  }
  const factor = monthlyRatesPercent.reduce(
    (acc, rate) => acc * (1 + rate / 100),
    1,
  );
  return Number(((factor - 1) * 100).toFixed(2));
}

export function mapIndicatorSeriesToHistory(
  rawSeries: MindicadorSeriesApiDto,
  source: 'live' | 'fallback',
  providerLabel: string,
): IndicatorHistoryClientDto {
  const sortedDesc = [...(rawSeries.serie ?? [])]
    .filter((p) => typeof p.valor === 'number')
    .sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime())
    .slice(0, 30);

  const values = sortedDesc.map((p) => p.valor);
  const currentValue = values[0] ?? 0;
  const min = values.length > 0 ? Math.min(...values) : 0;
  const max = values.length > 0 ? Math.max(...values) : 0;
  const average =
    values.length > 0
      ? Number((values.reduce((acc, v) => acc + v, 0) / values.length).toFixed(2))
      : 0;

  const points: IndicatorHistoryPointClientDto[] = sortedDesc.map((point, index) => {
    const olderPoint = sortedDesc[index + 1];
    const deltaFromPrev = olderPoint
      ? Number((point.valor - olderPoint.valor).toFixed(2))
      : null;

    return {
      isoDate: point.fecha,
      dateLabel:
        rawSeries.codigo === 'ipc' || rawSeries.codigo === 'utm'
          ? formatMonthYearEs(point.fecha)
          : formatShortDateEs(point.fecha),
      value: point.valor,
      formattedValue: formatMetricValue(
        point.valor,
        rawSeries.unidad_medida,
        rawSeries.codigo,
      ),
      deltaFromPrev,
    };
  });

  return {
    code: rawSeries.codigo,
    name: rawSeries.nombre,
    unit: rawSeries.unidad_medida,
    source,
    providerLabel,
    currentValue,
    formattedCurrentValue: formatMetricValue(
      currentValue,
      rawSeries.unidad_medida,
      rawSeries.codigo,
    ),
    min,
    max,
    average,
    formattedMin: formatMetricValue(min, rawSeries.unidad_medida, rawSeries.codigo),
    formattedMax: formatMetricValue(max, rawSeries.unidad_medida, rawSeries.codigo),
    formattedAverage: formatMetricValue(average, rawSeries.unidad_medida, rawSeries.codigo),
    points,
  };
}

export function mapSeriesToDateQuote(
  rawSeries: MindicadorSeriesApiDto,
  requestedIsoDate: string,
  source: 'live' | 'fallback',
): IndicatorDateQuoteClientDto {
  const first = rawSeries.serie?.[0];
  const resolvedIso = first?.fecha ?? requestedIsoDate;
  const val = first?.valor ?? 0;

  return {
    code: rawSeries.codigo,
    name: rawSeries.nombre,
    requestedIsoDate,
    resolvedDateLabel: formatShortDateEs(resolvedIso),
    value: val,
    formattedValue: formatMetricValue(val, rawSeries.unidad_medida, rawSeries.codigo),
    unit: rawSeries.unidad_medida,
    source,
  };
}
