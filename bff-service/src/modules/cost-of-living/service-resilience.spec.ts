import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { HttpService } from '@nestjs/axios';
import { throwError } from 'rxjs';
import { CostOfLivingController } from './cost-of-living.controller';
import { CostOfLivingService } from './cost-of-living.service';

describe('CostOfLivingController & Service Resilience', () => {
  it('returns structured overview, 11-year trajectories and history even when external APIs fail', async () => {
    const failingHttp = {
      get: () => throwError(() => new Error('Simulated upstream 503 / timeout')),
    } as unknown as HttpService;

    const service = new CostOfLivingService(failingHttp);
    const controller = new CostOfLivingController(service);

    const overview = await controller.getOverview('Región del Biobío', 'true');
    assert.equal(overview.selectedRegion, 'Región del Biobío');
    assert.equal(overview.status.isDegraded, true);
    assert.equal(overview.status.indicatorsSource, 'fallback');
    assert.equal(overview.status.odepaSource, 'fallback');
    assert.equal(overview.indicators.length, 4);
    assert.equal(overview.availableYears.length, 11);
    assert.ok(overview.foodPrices.length >= 14);
    assert.ok(overview.status.warnings.length >= 2);

    const ufHistory = await controller.getIndicatorHistory('uf');
    assert.equal(ufHistory.code, 'uf');
    assert.equal(ufHistory.source, 'fallback');
    assert.ok(ufHistory.points.length >= 10);

    const historicalQuote = await controller.getIndicatorByDate(
      'uf',
      '2018-05-15',
    );
    assert.equal(historicalQuote.code, 'uf');
    assert.equal(historicalQuote.source, 'fallback');
    assert.ok(historicalQuote.value > 25000 && historicalQuote.value < 30000);

    const catalog = controller.getSourcesCatalog();
    assert.equal(catalog.sources.length, 3);
    const wage2026 = catalog.minimumWageAuditTable.find((w) => w.year === 2026);
    assert.equal(wage2026?.minimumWageClp, 553553);
    assert.equal(wage2026?.minimumWageLaw, 'Ley N° 21.830');
    assert.equal(wage2026?.weeklyLegalHours, 42);
    assert.equal(wage2026?.hourlyMinimumWageClp, 3075);

    const probe = await controller.probeExternalSource('odepa-datastore', '2026');
    assert.equal(probe.target, 'odepa-datastore');
    assert.equal(probe.sourceMode, 'fallback');
  });
});
