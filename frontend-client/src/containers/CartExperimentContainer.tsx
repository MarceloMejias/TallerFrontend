import {
  Alert,
  AlertTitle,
  Box,
  Skeleton,
  Snackbar,
} from '@mui/material';
import dayjs, { type Dayjs } from 'dayjs';
import { useEffect, useMemo, useState } from 'react';
import { BanknoteShrinkView } from '../components/BanknoteShrinkView';
import { CartProtagonistView } from '../components/CartProtagonistView';
import { FloatingControlDock } from '../components/FloatingControlDock';
import { HistoricalShockTable } from '../components/HistoricalShockTable';
import { IndicatorHistoryDialog } from '../components/IndicatorHistoryDialog';
import { ProductEvolutionDialog } from '../components/ProductEvolutionDialog';
import { ShockDashboardView } from '../components/ShockDashboardView';
import { SourcesPlaygroundView } from '../components/SourcesPlaygroundView';
import { useCostOfLiving } from '../context/CostOfLivingContext';
import type {
  CartReceiptLine,
  CartShockMetrics,
  FoodPriceItemDto,
  IndicatorDateQuoteDto,
} from '../types/costOfLiving.types';

export type ExperimentViewMode =
  | 'cart'
  | 'dashboard'
  | 'ranking'
  | 'banknote'
  | 'sources';

export interface CartExperimentContainerProps {
  viewMode: ExperimentViewMode;
  sidebarOffsetPx: number;
}

function getPriceInYear(
  item: FoodPriceItemDto,
  year: number,
  channelMode: 'supermarket' | 'fair',
): number {
  const pt =
    item.yearlyHistory.find((h) => h.year === year) ??
    item.yearlyHistory[0];
  if (!pt) {
    return item.supermarketAvg;
  }
  if (channelMode === 'fair' && pt.fairPrice !== null) {
    return pt.fairPrice;
  }
  return pt.supermarketPrice;
}

export function CartExperimentContainer({
  viewMode,
  sidebarOffsetPx,
}: CartExperimentContainerProps) {
  const {
    overview,
    selectedRegion,
    baseYear,
    channelMode,
    confiscationMode,
    cart,
    loading,
    isRefreshing,
    error,
    selectedHistory,
    historyDialogOpen,
    historyLoading,
    sourcesCatalog,
    probeResult,
    probeLoading,
    snackbar,
    setBaseYear,
    setChannelMode,
    setConfiscationMode,
    incrementItem,
    decrementItem,
    removeItem,
    clearCart,
    applyPreset,
    refreshData,
    changeRegion,
    openIndicatorHistory,
    lookupIndicatorByDate,
    ensureSourcesCatalog,
    runSourceProbe,
    closeIndicatorHistory,
    closeSnackbar,
  } = useCostOfLiving();

  const [inspectedProduct, setInspectedProduct] =
    useState<FoodPriceItemDto | null>(null);

  const [exactDate, setExactDate] = useState<Dayjs | null>(
    dayjs('2016-11-15'),
  );
  const [historicalUfQuote, setHistoricalUfQuote] =
    useState<IndicatorDateQuoteDto | null>(null);

  const handleChangeBaseYear = (year: number) => {
    setBaseYear(year);
    setExactDate((prev) =>
      (prev ?? dayjs('2016-11-15')).year(year),
    );
  };

  const handleChangeExactDate = (nextDate: Dayjs | null) => {
    setExactDate(nextDate);
    if (nextDate && nextDate.isValid()) {
      const y = Math.min(2025, Math.max(2016, nextDate.year()));
      if (y !== baseYear) {
        setBaseYear(y);
      }
    }
  };

  useEffect(() => {
    if (!exactDate || !exactDate.isValid()) {
      setHistoricalUfQuote(null);
      return;
    }

    let cancelled = false;
    const iso = exactDate.format('YYYY-MM-DD');
    void lookupIndicatorByDate('uf', iso).then((quote) => {
      if (!cancelled) {
        setHistoricalUfQuote(quote);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [exactDate, lookupIndicatorByDate]);

  useEffect(() => {
    if (viewMode === 'sources') {
      void ensureSourcesCatalog();
    }
  }, [viewMode, ensureSourcesCatalog]);

  const { lines, metrics } = useMemo<{
    lines: CartReceiptLine[];
    metrics: CartShockMetrics;
  }>(() => {
    const items = overview?.foodPrices ?? [];
    const benchmarks = overview?.yearlyBenchmarks ?? [];

    const benchThen =
      benchmarks.find((b) => b.year === baseYear) ??
      benchmarks[0] ?? {
        year: baseYear,
        ufValue: 26347.98,
        usdValue: 669.47,
        minimumWageClp: 257500,
        weeklyLegalHours: 45,
        hourlyMinimumWageClp: 1335,
        minimumWageLaw: 'Ley N° 20.935',
        minimumWageEffectiveDate: '2016-07-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=20935',
        ipcIndexBase2016: 100,
      };
    const benchNow =
      benchmarks[benchmarks.length - 1] ?? {
        year: 2026,
        ufValue: 41467.45,
        usdValue: 1026.1,
        minimumWageClp: 553553,
        weeklyLegalHours: 42,
        hourlyMinimumWageClp: 3075,
        minimumWageLaw: 'Ley N° 21.830',
        minimumWageEffectiveDate: '2026-05-01',
        minimumWageBcnUrl: 'https://www.bcn.cl/leychile/navegar?idLey=21830',
        ipcIndexBase2016: 156.2,
      };

    const rawLines: Omit<CartReceiptLine, 'confiscatedAtCheckout'>[] = [];
    for (const item of items) {
      const qty = cart[item.id] ?? 0;
      if (qty <= 0) continue;

      const unitThen = getPriceInYear(item, baseYear, channelMode);
      const unitNow = getPriceInYear(item, 2026, channelMode);
      const lineThen = unitThen * qty;
      const lineNow = unitNow * qty;
      const lineDeltaClp = lineNow - lineThen;
      const lineSurgePercent =
        lineThen > 0
          ? Number((((lineNow - lineThen) / lineThen) * 100).toFixed(1))
          : 0;

      rawLines.push({
        item,
        qty,
        unitThen,
        unitNow,
        lineThen,
        lineNow,
        lineDeltaClp,
        lineSurgePercent,
      });
    }

    const totalThenClp = rawLines.reduce((acc, l) => acc + l.lineThen, 0);
    const totalNowClp = rawLines.reduce((acc, l) => acc + l.lineNow, 0);
    const totalItemsCount = rawLines.reduce((acc, l) => acc + l.qty, 0);

    let runningSpendToday = 0;
    let confiscatedLinesCount = 0;
    let confiscatedUnitsCount = 0;

    const computedLines: CartReceiptLine[] = rawLines.map((l) => {
      if (runningSpendToday + l.lineNow <= totalThenClp) {
        runningSpendToday += l.lineNow;
        return { ...l, confiscatedAtCheckout: false };
      }

      const affordableUnits =
        l.unitNow > 0
          ? Math.max(
              0,
              Math.floor((totalThenClp - runningSpendToday) / l.unitNow),
            )
          : 0;
      const lostUnits = l.qty - affordableUnits;
      runningSpendToday += affordableUnits * l.unitNow;

      if (lostUnits > 0) {
        confiscatedLinesCount += 1;
        confiscatedUnitsCount += lostUnits;
      }

      return {
        ...l,
        confiscatedAtCheckout: lostUnits > 0,
      };
    });

    const extraClpPaid = Math.max(0, totalNowClp - totalThenClp);
    const cartInflationPercent =
      totalThenClp > 0
        ? Number((((totalNowClp - totalThenClp) / totalThenClp) * 100).toFixed(1))
        : 0;

    const officialIpcPercent =
      benchThen.ipcIndexBase2016 > 0
        ? Number(
            (
              ((benchNow.ipcIndexBase2016 - benchThen.ipcIndexBase2016) /
                benchThen.ipcIndexBase2016) *
              100
            ).toFixed(1),
          )
        : 0;

    const realityGapMultiplier =
      officialIpcPercent > 0
        ? Number((cartInflationPercent / officialIpcPercent).toFixed(1))
        : 0;

    const hourlyMinThen =
      benchThen.hourlyMinimumWageClp || benchThen.minimumWageClp / 180;
    const hourlyMinNow =
      benchNow.hourlyMinimumWageClp || benchNow.minimumWageClp / 168;

    const villainItem =
      computedLines.length > 0
        ? [...computedLines].sort(
            (a, b) => b.lineSurgePercent - a.lineSurgePercent,
          )[0]
        : null;

    const base2016Total = rawLines.reduce(
      (acc, l) => acc + getPriceInYear(l.item, 2016, channelMode) * l.qty,
      0,
    );

    const yearlyCartTotals = benchmarks.map((b) => {
      const yearSum = rawLines.reduce(
        (acc, l) => acc + getPriceInYear(l.item, b.year, channelMode) * l.qty,
        0,
      );
      const ipcProjectedClp = Math.round(
        base2016Total * (b.ipcIndexBase2016 / 100),
      );
      return {
        year: b.year,
        totalClp: yearSum,
        ipcProjectedClp,
      };
    });

    return {
      lines: computedLines,
      metrics: {
        totalItemsCount,
        totalThenClp,
        totalNowClp,
        extraClpPaid,
        cartInflationPercent,
        officialIpcPercent,
        realityGapMultiplier,
        confiscatedLinesCount,
        confiscatedUnitsCount,
        hoursMinWageThen: hourlyMinThen > 0 ? totalThenClp / hourlyMinThen : 0,
        hoursMinWageNow: hourlyMinNow > 0 ? totalNowClp / hourlyMinNow : 0,
        currentMinWageClp: benchNow.minimumWageClp,
        currentMinWageLaw: benchNow.minimumWageLaw,
        currentWeeklyHours: benchNow.weeklyLegalHours,
        currentHourlyWageClp: benchNow.hourlyMinimumWageClp,
        currentMinWageBcnUrl: benchNow.minimumWageBcnUrl,
        totalThenUf: benchThen.ufValue > 0 ? totalThenClp / benchThen.ufValue : 0,
        totalNowUf: benchNow.ufValue > 0 ? totalNowClp / benchNow.ufValue : 0,
        villainItem,
        yearlyCartTotals,
      },
    };
  }, [overview, cart, baseYear, channelMode]);

  return (
    <div className="container-fluid pt-3 pt-lg-4 pb-5 mb-5 px-3 px-lg-4">
      {error && (
        <Alert severity="error" variant="outlined" sx={{ mb: 2.5, bgcolor: '#ffffff' }}>
          <AlertTitle sx={{ fontWeight: 700 }}>
            Sin respuesta del BFF NestJS
          </AlertTitle>
          {error}
        </Alert>
      )}

      {!error && overview?.status.isDegraded && (
        <Alert severity="warning" variant="outlined" sx={{ mb: 2, py: 0.4, bgcolor: '#ffffff' }}>
          {overview.status.warnings.join(' · ')}
        </Alert>
      )}

      {loading && !overview ? (
        <Box>
          <div className="row g-4">
            <div className="col-12 col-xl-7">
              <Skeleton variant="rectangular" height={560} />
            </div>
            <div className="col-12 col-xl-5">
              <Skeleton variant="rectangular" height={560} />
            </div>
          </div>
        </Box>
      ) : overview ? (
        <>
          {viewMode === 'cart' && (
            <CartProtagonistView
              baseYear={baseYear}
              channelMode={channelMode}
              confiscationMode={confiscationMode}
              items={overview.foodPrices}
              cart={cart}
              lines={lines}
              metrics={metrics}
              onToggleConfiscation={setConfiscationMode}
              onApplyPreset={applyPreset}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
              onRemoveLine={removeItem}
              onClearCart={clearCart}
              onInspectProduct={setInspectedProduct}
            />
          )}

          {viewMode === 'dashboard' && (
            <ShockDashboardView
              baseYear={baseYear}
              selectedRegion={overview.selectedRegion}
              items={overview.foodPrices}
              indicators={overview.indicators}
              metrics={metrics}
              onInspectIndicator={(code) => void openIndicatorHistory(code)}
              onInspectProduct={setInspectedProduct}
            />
          )}

          {viewMode === 'ranking' && (
            <HistoricalShockTable
              region={overview.selectedRegion}
              baseYear={baseYear}
              channelMode={channelMode}
              items={overview.foodPrices}
              cart={cart}
              source={overview.status.odepaSource}
              onIncrement={incrementItem}
              onDecrement={decrementItem}
              onInspectProduct={setInspectedProduct}
            />
          )}

          {viewMode === 'banknote' && (
            <BanknoteShrinkView
              baseYear={baseYear}
              channelMode={channelMode}
              items={overview.foodPrices}
              cart={cart}
              onInspectProduct={setInspectedProduct}
            />
          )}

          {viewMode === 'sources' && (
            <SourcesPlaygroundView
              catalog={sourcesCatalog}
              availableRegions={overview.availableRegions}
              selectedRegion={selectedRegion}
              probeResult={probeResult}
              probeLoading={probeLoading}
              onRunProbe={(params) => void runSourceProbe(params)}
            />
          )}

          {/* Barra Flotante Inferior Compacta de Controles */}
          <FloatingControlDock
            baseYear={baseYear}
            availableYears={overview.availableYears}
            selectedRegion={selectedRegion}
            availableRegions={overview.availableRegions}
            channelMode={channelMode}
            isRefreshing={isRefreshing}
            exactDate={exactDate}
            historicalUfQuote={historicalUfQuote}
            metrics={metrics}
            sidebarOffsetPx={sidebarOffsetPx}
            onChangeBaseYear={handleChangeBaseYear}
            onChangeExactDate={handleChangeExactDate}
            onChangeRegion={(reg) => void changeRegion(reg)}
            onChangeChannel={setChannelMode}
            onRefresh={() => void refreshData()}
          />
        </>
      ) : null}

      <ProductEvolutionDialog
        product={inspectedProduct}
        baseYear={baseYear}
        onAddOne={incrementItem}
        onClose={() => setInspectedProduct(null)}
      />

      <IndicatorHistoryDialog
        open={historyDialogOpen}
        loading={historyLoading}
        history={selectedHistory}
        onClose={closeIndicatorHistory}
      />

      <Snackbar
        open={snackbar.open}
        autoHideDuration={3500}
        onClose={closeSnackbar}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert
          onClose={closeSnackbar}
          severity={snackbar.severity}
          sx={{
            width: '100%',
            bgcolor: '#141413',
            color: '#f6f5f0',
            borderRadius: '4px',
            '& .MuiAlert-icon': { color: '#f6f5f0' },
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
}
