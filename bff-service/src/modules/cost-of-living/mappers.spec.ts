import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  FALLBACK_MINDICADOR_SUMMARY,
  FALLBACK_ODEPA_RECORDS,
  HISTORICAL_YEARS,
} from './fallback/cost-of-living.snapshot';
import {
  calibrateYearlyBenchmarks,
  computeCompoundInflation,
  mapSummaryToIndicators,
} from './mapper/indicators.mapper';
import { mapOdepaRecordsToFoodPrices } from './mapper/odepa-prices.mapper';

describe('BFF Pure Mappers — Historical Cart Shock Edition', () => {
  it('transforms Mindicador summary and calibrates 2016-2026 macro benchmarks', () => {
    const indicators = mapSummaryToIndicators(FALLBACK_MINDICADOR_SUMMARY);
    assert.equal(indicators.length, 4);
    assert.equal(indicators[0].code, 'uf');

    const benchmarks = calibrateYearlyBenchmarks(FALLBACK_MINDICADOR_SUMMARY);
    assert.equal(benchmarks.length, HISTORICAL_YEARS.length);
    assert.equal(benchmarks[0].year, 2016);
    assert.equal(benchmarks[benchmarks.length - 1].year, 2026);
  });

  it('computes compound inflation accurately', () => {
    const compound = computeCompoundInflation([1.0, 1.0]);
    assert.equal(compound, 2.01);
  });

  it('builds 11-year price evolution curves and decade shock metrics for ODEPA products', () => {
    const { selectedRegion, items } = mapOdepaRecordsToFoodPrices(
      FALLBACK_ODEPA_RECORDS,
      'Región de Valparaíso',
    );
    assert.equal(selectedRegion, 'Región de Valparaíso');
    assert.ok(items.length >= 14);
    assert.equal(items[0].yearlyHistory.length, HISTORICAL_YEARS.length);
    assert.ok(items[0].decadeSurgePercent > 80);
    assert.ok(
      items[0].yearlyHistory[0].unitsPerTenThousandClp >
        items[0].yearlyHistory[items[0].yearlyHistory.length - 1]
          .unitsPerTenThousandClp,
    );
  });
});
