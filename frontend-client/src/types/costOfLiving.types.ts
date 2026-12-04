export type IndicatorCategory =
  | 'Índice Reajustable'
  | 'Divisa'
  | 'Inflación'
  | 'Macroeconomía';

export interface IndicatorDto {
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

export interface IndicatorHistoryPointDto {
  isoDate: string;
  dateLabel: string;
  value: number;
  formattedValue: string;
  deltaFromPrev: number | null;
}

export interface IndicatorHistoryDto {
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
  points: IndicatorHistoryPointDto[];
}

export interface IndicatorDateQuoteDto {
  code: string;
  name: string;
  requestedIsoDate: string;
  resolvedDateLabel: string;
  value: number;
  formattedValue: string;
  unit: string;
  source: 'live' | 'fallback';
}

export interface YearlyMacroBenchmarkDto {
  year: number;
  ufValue: number;
  usdValue: number;
  minimumWageClp: number;
  weeklyLegalHours: number;
  hourlyMinimumWageClp: number;
  minimumWageLaw: string;
  minimumWageEffectiveDate: string;
  minimumWageBcnUrl: string;
  ipcIndexBase2016: number;
}

export interface ProductYearlyPricePointDto {
  year: number;
  supermarketPrice: number;
  fairPrice: number | null;
  unitsPerTenThousandClp: number;
}

export interface FoodPriceItemDto {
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
  yearlyHistory: ProductYearlyPricePointDto[];
  capturedPeriod: string;
}

export interface DataSourceStatusDto {
  indicatorsSource: 'live' | 'fallback';
  indicatorsProvider: string;
  ipcSource: 'live' | 'fallback';
  odepaSource: 'live' | 'fallback';
  isDegraded: boolean;
  warnings: string[];
  fetchedAt: string;
}

export interface CostOfLivingOverviewDto {
  selectedRegion: string;
  availableRegions: string[];
  availableYears: number[];
  indicators: IndicatorDto[];
  yearlyBenchmarks: YearlyMacroBenchmarkDto[];
  foodPrices: FoodPriceItemDto[];
  status: DataSourceStatusDto;
}

export type CartPresetId = 'once' | 'asado' | 'universitario' | 'despensa';

export interface CartReceiptLine {
  item: FoodPriceItemDto;
  qty: number;
  unitThen: number;
  unitNow: number;
  lineThen: number;
  lineNow: number;
  lineDeltaClp: number;
  lineSurgePercent: number;
  confiscatedAtCheckout: boolean;
}

export interface CartShockMetrics {
  totalItemsCount: number;
  totalThenClp: number;
  totalNowClp: number;
  extraClpPaid: number;
  cartInflationPercent: number;
  officialIpcPercent: number;
  realityGapMultiplier: number;
  confiscatedLinesCount: number;
  confiscatedUnitsCount: number;
  hoursMinWageThen: number;
  hoursMinWageNow: number;
  currentMinWageClp: number;
  currentMinWageLaw: string;
  currentWeeklyHours: number;
  currentHourlyWageClp: number;
  currentMinWageBcnUrl: string;
  totalThenUf: number;
  totalNowUf: number;
  villainItem: CartReceiptLine | null;
  yearlyCartTotals: { year: number; totalClp: number; ipcProjectedClp: number }[];
}

export type SourceProbeTarget =
  | 'odepa-packages'
  | 'odepa-datastore'
  | 'bcch-summary'
  | 'bcch-indicator'
  | 'bcch-date';

export interface SourceProbeParams {
  target: SourceProbeTarget;
  year?: number;
  region?: string;
  code?: string;
  date?: string;
  limit?: number;
}

export interface SourceProbeResultDto {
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

export interface VerifiableSourceDescriptorDto {
  id: string;
  name: string;
  institution: string;
  accessType:
    | 'API REST JSON Pública'
    | 'API CKAN Datastore Pública'
    | 'Normativa Legal Oficial (BCN / DT)';
  officialPortalUrl: string;
  upstreamExampleUrl: string;
  bffRoute: string;
  description: string;
}

export interface SourcesCatalogDto {
  sources: VerifiableSourceDescriptorDto[];
  minimumWageAuditTable: YearlyMacroBenchmarkDto[];
  odepaResourcesByYear: { year: number; resourceId: string }[];
  dtHourlyFormulaExplanation: string;
}
