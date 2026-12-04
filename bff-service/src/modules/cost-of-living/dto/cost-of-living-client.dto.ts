export type IndicatorCategory =
  | 'Índice Reajustable'
  | 'Divisa'
  | 'Inflación'
  | 'Macroeconomía';

export interface IndicatorClientDto {
  code: string;
  name: string;
  shortLabel: string;
  category: IndicatorCategory;
  value: number;
  formattedValue: string;
  unit: string;
  updatedAt: string;
  impactDescription: string;
}

export interface IndicatorHistoryPointClientDto {
  isoDate: string;
  dateLabel: string;
  value: number;
  formattedValue: string;
  deltaFromPrev: number | null;
}

export interface IndicatorHistoryClientDto {
  code: string;
  name: string;
  unit: string;
  source: 'live' | 'fallback';
  providerLabel: string;
  currentValue: number;
  formattedCurrentValue: string;
  min: number;
  max: number;
  average: number;
  formattedMin: string;
  formattedMax: string;
  formattedAverage: string;
  points: IndicatorHistoryPointClientDto[];
}

export interface IndicatorDateQuoteClientDto {
  code: string;
  name: string;
  requestedIsoDate: string;
  resolvedDateLabel: string;
  value: number;
  formattedValue: string;
  unit: string;
  source: 'live' | 'fallback';
}

export interface YearlyMacroBenchmarkClientDto {
  year: number;
  ufValue: number;
  usdValue: number;
  /** Ingreso Mínimo Mensual (trabajadores 18 a 65 años) fijado por Ley de la República */
  minimumWageClp: number;
  /** Jornada ordinaria semanal máxima vigente según Código del Trabajo / Ley 21.561 */
  weeklyLegalHours: number;
  /** Valor hora ordinaria calculado con la fórmula oficial de la Dirección del Trabajo */
  hourlyMinimumWageClp: number;
  /** Cuerpo legal verificable en Biblioteca del Congreso Nacional (LeyChile) */
  minimumWageLaw: string;
  minimumWageEffectiveDate: string;
  minimumWageBcnUrl: string;
  /** Índice acumulado base 100 en 2016 según variaciones oficiales IPC INE */
  ipcIndexBase2016: number;
}

export interface ProductYearlyPricePointClientDto {
  year: number;
  supermarketPrice: number;
  fairPrice: number | null;
  unitsPerTenThousandClp: number;
}

export interface FoodPriceItemClientDto {
  id: string;
  emoji: string;
  product: string;
  category: string;
  unit: string;
  region: string;
  supermarketAvg: number;
  fairAvg: number | null;
  specialistAvg: number | null;
  referenceAvg: number;
  minPrice: number;
  maxPrice: number;
  bestChannel: 'Feria libre' | 'Supermercado' | 'Comercio local';
  savingsPercent: number;
  shockScore: number;
  price2016: number;
  decadeSurgePercent: number;
  shockTagline: string;
  defaultCartQty: number;
  yearlyHistory: ProductYearlyPricePointClientDto[];
  capturedPeriod: string;
}

export interface DataSourceStatusClientDto {
  indicatorsSource: 'live' | 'fallback';
  indicatorsProvider: string;
  ipcSource: 'live' | 'fallback';
  odepaSource: 'live' | 'fallback';
  isDegraded: boolean;
  warnings: string[];
  fetchedAt: string;
}

export interface CostOfLivingOverviewClientDto {
  selectedRegion: string;
  availableRegions: string[];
  availableYears: number[];
  indicators: IndicatorClientDto[];
  yearlyBenchmarks: YearlyMacroBenchmarkClientDto[];
  foodPrices: FoodPriceItemClientDto[];
  status: DataSourceStatusClientDto;
}

export type SourceProbeTarget =
  | 'odepa-packages'
  | 'odepa-datastore'
  | 'bcch-summary'
  | 'bcch-indicator'
  | 'bcch-date';

export interface SourceProbeResultClientDto {
  target: SourceProbeTarget;
  bffEndpoint: string;
  upstreamUrl: string;
  sourceMode: 'live' | 'fallback';
  httpStatus: number;
  latencyMs: number;
  checkedAt: string;
  note: string;
  rawExternalSample: unknown;
  mappedClientSample: unknown;
}

export interface VerifiableSourceDescriptorClientDto {
  id: string;
  name: string;
  institution: string;
  accessType: 'API REST JSON Pública' | 'API CKAN Datastore Pública' | 'Normativa Legal Oficial (BCN / DT)';
  officialPortalUrl: string;
  upstreamExampleUrl: string;
  bffRoute: string;
  description: string;
}

export interface SourcesCatalogClientDto {
  sources: VerifiableSourceDescriptorClientDto[];
  minimumWageAuditTable: YearlyMacroBenchmarkClientDto[];
  odepaResourcesByYear: { year: number; resourceId: string }[];
  dtHourlyFormulaExplanation: string;
}
