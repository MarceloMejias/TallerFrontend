"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
var strict_1 = require("node:assert/strict");
var node_test_1 = require("node:test");
var cost_of_living_snapshot_1 = require("./fallback/cost-of-living.snapshot");
var indicators_mapper_1 = require("./mapper/indicators.mapper");
var odepa_prices_mapper_1 = require("./mapper/odepa-prices.mapper");
(0, node_test_1.describe)('BFF Pure Mappers — Historical Cart Shock Edition', function () {
    (0, node_test_1.it)('transforms Mindicador summary and calibrates 2016-2026 macro benchmarks', function () {
        var indicators = (0, indicators_mapper_1.mapSummaryToIndicators)(cost_of_living_snapshot_1.FALLBACK_MINDICADOR_SUMMARY);
        strict_1.default.equal(indicators.length, 4);
        strict_1.default.equal(indicators[0].code, 'uf');
        var benchmarks = (0, indicators_mapper_1.calibrateYearlyBenchmarks)(cost_of_living_snapshot_1.FALLBACK_MINDICADOR_SUMMARY);
        strict_1.default.equal(benchmarks.length, cost_of_living_snapshot_1.HISTORICAL_YEARS.length);
        strict_1.default.equal(benchmarks[0].year, 2016);
        strict_1.default.equal(benchmarks[benchmarks.length - 1].year, 2026);
    });
    (0, node_test_1.it)('computes compound inflation accurately', function () {
        var compound = (0, indicators_mapper_1.computeCompoundInflation)([1.0, 1.0]);
        strict_1.default.equal(compound, 2.01);
    });
    (0, node_test_1.it)('builds 11-year price evolution curves and decade shock metrics for ODEPA products', function () {
        var _a = (0, odepa_prices_mapper_1.mapOdepaRecordsToFoodPrices)(cost_of_living_snapshot_1.FALLBACK_ODEPA_RECORDS, 'Región de Valparaíso'), selectedRegion = _a.selectedRegion, items = _a.items;
        strict_1.default.equal(selectedRegion, 'Región de Valparaíso');
        strict_1.default.ok(items.length >= 14);
        strict_1.default.equal(items[0].yearlyHistory.length, cost_of_living_snapshot_1.HISTORICAL_YEARS.length);
        strict_1.default.ok(items[0].decadeSurgePercent > 80);
        strict_1.default.ok(items[0].yearlyHistory[0].unitsPerTenThousandClp >
            items[0].yearlyHistory[items[0].yearlyHistory.length - 1]
                .unitsPerTenThousandClp);
    });
});
