import {
  Box,
  Card,
  CardContent,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMemo } from 'react';
import type {
  CartShockMetrics,
  FoodPriceItemDto,
  IndicatorDto,
} from '../types/costOfLiving.types';
import { FoodItemIcon } from './FoodItemIcon';

export interface ShockDashboardViewProps {
  baseYear: number;
  selectedRegion: string;
  items: FoodPriceItemDto[];
  indicators: IndicatorDto[];
  metrics: CartShockMetrics;
  onInspectIndicator: (code: string) => void;
  onInspectProduct: (item: FoodPriceItemDto) => void;
}

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export function ShockDashboardView({
  baseYear,
  selectedRegion,
  items,
  indicators,
  metrics,
  onInspectIndicator,
  onInspectProduct,
}: ShockDashboardViewProps) {
  const categoryStats = useMemo(() => {
    const acc = new Map<string, { sumSurge: number; count: number }>();
    for (const item of items) {
      const pThen =
        item.yearlyHistory.find((h) => h.year === baseYear)?.supermarketPrice ??
        item.price2016;
      const surge =
        pThen > 0 ? ((item.supermarketAvg - pThen) / pThen) * 100 : 0;
      const cur = acc.get(item.category) ?? { sumSurge: 0, count: 0 };
      cur.sumSurge += surge;
      cur.count += 1;
      acc.set(item.category, cur);
    }

    return Array.from(acc.entries())
      .map(([category, v]) => ({
        category,
        avgSurge: Number((v.sumSurge / Math.max(1, v.count)).toFixed(1)),
        count: v.count,
      }))
      .sort((a, b) => b.avgSurge - a.avgSurge);
  }, [items, baseYear]);

  const topFairDeals = useMemo(() => {
    return items
      .filter((i) => i.fairAvg !== null && i.savingsPercent > 0)
      .sort((a, b) => b.savingsPercent - a.savingsPercent)
      .slice(0, 6);
  }, [items]);

  const chartSvg = useMemo(() => {
    const pts = metrics.yearlyCartTotals;
    if (pts.length < 2 || metrics.totalNowClp <= 0) return null;

    const width = 680;
    const height = 240;
    const padX = 42;
    const padY = 28;

    const allVals = pts.flatMap((p) => [p.totalClp, p.ipcProjectedClp]);
    const minVal = Math.min(...allVals) * 0.92;
    const maxVal = Math.max(...allVals) * 1.06;
    const span = Math.max(1, maxVal - minVal);

    const toCoord = (idx: number, val: number) => {
      const x =
        padX + (idx / Math.max(1, pts.length - 1)) * (width - padX * 2);
      const y =
        height - padY - ((val - minVal) / span) * (height - padY * 2);
      return { x, y };
    };

    const realCoords = pts.map((p, idx) => ({
      ...toCoord(idx, p.totalClp),
      year: p.year,
      real: p.totalClp,
      ipc: p.ipcProjectedClp,
    }));
    const ipcCoords = pts.map((p, idx) => toCoord(idx, p.ipcProjectedClp));

    const realPath = realCoords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');
    const ipcPath = ipcCoords
      .map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(' ');

    const areaPolygon = [
      ...realCoords.map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`),
      ...[...ipcCoords]
        .reverse()
        .map((c) => `${c.x.toFixed(1)},${c.y.toFixed(1)}`),
    ].join(' ');

    const gridY = [0.25, 0.5, 0.75].map(
      (f) => height - padY - f * (height - padY * 2),
    );

    return {
      width,
      height,
      padX,
      gridY,
      realCoords,
      realPath,
      ipcPath,
      areaPolygon,
    };
  }, [metrics]);

  const maxCatSurge = Math.max(100, ...categoryStats.map((c) => c.avgSurge));

  return (
    <Box>
      {/* Cabecera tipográfica directa */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Panorama e inflación de alimentos
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Comparación entre la variación real de tu carro en {selectedRegion} y el índice general de precios (IPC) entre {baseYear} y 2026.
        </Typography>
      </Box>

      {/* 4 Columnas Tipográficas Abiertas con Regla Superior */}
      <div className="row g-4 mb-4" style={{ fontVariantNumeric: 'tabular-nums' }}>
        <div className="col-12 col-sm-6 col-xl-3">
          <Box sx={{ pt: 1.5, borderTop: '2px solid #141413' }}>
            <Typography
              variant="caption"
              sx={{
                color: '#66645e',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 600,
              }}
            >
              Variación del carro ({baseYear}–2026)
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 700, color: '#b91c1c', lineHeight: 1.15, mt: 0.5 }}>
              +{metrics.cartInflationPercent.toLocaleString('es-CL')}%
            </Typography>
            <Typography variant="caption" color="text.secondary">
              De {clp.format(metrics.totalThenClp)} a {clp.format(metrics.totalNowClp)} (+
              {clp.format(metrics.extraClpPaid)})
            </Typography>
          </Box>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <Box sx={{ pt: 1.5, borderTop: '2px solid #141413' }}>
            <Typography
              variant="caption"
              sx={{
                color: '#66645e',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 600,
              }}
            >
              Relación frente a IPC oficial
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1.15, mt: 0.5 }}>
              {metrics.realityGapMultiplier.toLocaleString('es-CL')}×
            </Typography>
            <Typography variant="caption" color="text.secondary">
              IPC general INE acumulado: +{metrics.officialIpcPercent.toLocaleString('es-CL')}%
            </Typography>
          </Box>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <Box sx={{ pt: 1.5, borderTop: '2px solid #141413' }}>
            <Typography
              variant="caption"
              sx={{
                color: '#66645e',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 600,
              }}
            >
              Horas de sueldo mínimo
            </Typography>
            <Typography sx={{ fontSize: '2rem', fontWeight: 700, lineHeight: 1.15, mt: 0.5 }}>
              {metrics.hoursMinWageNow.toLocaleString('es-CL', {
                maximumFractionDigits: 1,
              })}{' '}
              h
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {baseYear}:{' '}
              {metrics.hoursMinWageThen.toLocaleString('es-CL', {
                maximumFractionDigits: 1,
              })}{' '}
              h · Hoy{' '}
              <a
                href={metrics.currentMinWageBcnUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#141413', textDecoration: 'underline' }}
              >
                {metrics.currentMinWageLaw}
              </a>{' '}
              ({clp.format(metrics.currentHourlyWageClp)}/h)
            </Typography>
          </Box>
        </div>

        <div className="col-12 col-sm-6 col-xl-3">
          <Box sx={{ pt: 1.5, borderTop: '2px solid #141413' }}>
            <Typography
              variant="caption"
              sx={{
                color: '#66645e',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontWeight: 600,
              }}
            >
              Mayor incidencia en tu compra
            </Typography>
            {metrics.villainItem ? (
              <>
                <Typography
                  sx={{ fontSize: '1.15rem', fontWeight: 700, mt: 0.75, lineHeight: 1.25 }}
                  noWrap
                >
                  {metrics.villainItem.item.product}
                </Typography>
                <Typography variant="caption" sx={{ color: '#b91c1c', fontWeight: 600 }}>
                  +{metrics.villainItem.lineSurgePercent.toLocaleString('es-CL')}% desde{' '}
                  {baseYear}
                </Typography>
              </>
            ) : (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                Sin productos seleccionados
              </Typography>
            )}
          </Box>
        </div>
      </div>

      {/* Gráfico Principal + Alza por Grupo */}
      <div className="row g-4 mb-4">
        <div className="col-12 col-xl-7">
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 0.25 }}>
                Divergencia histórica: costo del carro vs. IPC general (2016–2026)
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                La brecha sombreada muestra el sobrecosto alimentario frente al promedio general del INE.
              </Typography>

              {chartSvg ? (
                <Box sx={{ width: '100%', overflowX: 'auto' }}>
                  <svg
                    viewBox={`0 0 ${chartSvg.width} ${chartSvg.height}`}
                    style={{ width: '100%', height: 'auto', display: 'block' }}
                  >
                    {chartSvg.gridY.map((gy) => (
                      <line
                        key={gy}
                        x1={chartSvg.padX}
                        x2={chartSvg.width - chartSvg.padX}
                        y1={gy}
                        y2={gy}
                        stroke="#ebe8e0"
                        strokeWidth="1"
                      />
                    ))}

                    <polygon
                      points={chartSvg.areaPolygon}
                      fill="rgba(185, 28, 28, 0.08)"
                    />

                    <path
                      d={chartSvg.ipcPath}
                      fill="none"
                      stroke="#66645e"
                      strokeWidth="2"
                      strokeDasharray="5 4"
                    />

                    <path
                      d={chartSvg.realPath}
                      fill="none"
                      stroke="#b91c1c"
                      strokeWidth="2.5"
                    />

                    {chartSvg.realCoords.map((c) => {
                      const isHighlight = c.year === baseYear || c.year === 2026;
                      return (
                        <g key={c.year}>
                          <Tooltip
                            title={`${c.year} · Carro: ${clp.format(
                              c.real,
                            )} | Según IPC: ${clp.format(c.ipc)}`}
                            arrow
                          >
                            <circle
                              cx={c.x}
                              cy={c.y}
                              r={isHighlight ? 4.5 : 3}
                              fill={isHighlight ? '#b91c1c' : '#ffffff'}
                              stroke="#b91c1c"
                              strokeWidth="2"
                              style={{ cursor: 'pointer' }}
                            />
                          </Tooltip>
                          <text
                            x={c.x}
                            y={chartSvg.height - 6}
                            textAnchor="middle"
                            fontSize="11"
                            fontWeight={isHighlight ? '700' : '400'}
                            fill={isHighlight ? '#141413' : '#66645e'}
                          >
                            {c.year}
                          </text>
                        </g>
                      );
                    })}
                  </svg>

                  <Stack
                    direction="row"
                    spacing={3}
                    sx={{ mt: 1.5, pt: 1.25, borderTop: '1px solid #ebe8e0' }}
                  >
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box sx={{ width: 16, height: 2.5, bgcolor: '#b91c1c' }} />
                      <Typography variant="caption" color="text.secondary">
                        Costo observado del carro (ODEPA)
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Box
                        sx={{
                          width: 16,
                          height: 0,
                          borderTop: '2px dashed #66645e',
                        }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        Proyección teórica según IPC (INE)
                      </Typography>
                    </Stack>
                  </Stack>
                </Box>
              ) : (
                <Typography
                  variant="body2"
                  color="text.secondary"
                  sx={{ py: 6, textAlign: 'center' }}
                >
                  Agrega alimentos en la vista del carro para trazar la serie.
                </Typography>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="col-12 col-xl-5">
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 0.25 }}>
                Alza media por grupo ({baseYear}–2026)
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
                Promedio simple por familia de productos monitoreados
              </Typography>

              <Stack spacing={1.75} sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {categoryStats.map((cat) => (
                  <Box key={cat.category}>
                    <Stack
                      direction="row"
                      justifyContent="space-between"
                      sx={{ mb: 0.4 }}
                    >
                      <Typography variant="body2" sx={{ fontSize: '0.82rem' }}>
                        {cat.category}
                      </Typography>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, fontSize: '0.82rem', color: '#141413' }}
                      >
                        +{cat.avgSurge.toLocaleString('es-CL')}%
                      </Typography>
                    </Stack>
                    <Box sx={{ height: 4, bgcolor: '#efede6', width: '100%' }}>
                      <Box
                        sx={{
                          height: '100%',
                          width: `${Math.min(100, (cat.avgSurge / maxCatSurge) * 100)}%`,
                          bgcolor: '#141413',
                        }}
                      />
                    </Box>
                  </Box>
                ))}
              </Stack>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Brecha Supermercado vs Feria + Indicadores BCCh */}
      <div className="row g-4">
        <div className="col-12 col-lg-7">
          <Card>
            <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 0.25 }}>
                Diferencia Supermercado vs. Feria libre (hoy)
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                Productos con mayor dispersión de precio entre canales en {selectedRegion}
              </Typography>

              <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {topFairDeals.map((deal) => (
                  <Box
                    key={deal.id}
                    onClick={() => onInspectProduct(deal)}
                    sx={{
                      py: 1.15,
                      borderBottom: '1px solid #ebe8e0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#faf9f5' },
                    }}
                  >
                    <Box>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        <FoodItemIcon
                          product={deal.product}
                          category={deal.category}
                          size={24}
                        />{' '}
                        {deal.product}{' '}
                        <span style={{ color: '#66645e', fontWeight: 400 }}>
                          ({deal.unit})
                        </span>
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Supermercado {clp.format(deal.supermarketAvg)} · Feria{' '}
                        <strong style={{ color: '#141413' }}>
                          {clp.format(deal.fairAvg ?? deal.supermarketAvg)}
                        </strong>
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{ fontWeight: 700, color: '#141413', whiteSpace: 'nowrap' }}
                    >
                      −{deal.savingsPercent.toLocaleString('es-CL')}% en feria
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </div>

        <div className="col-12 col-lg-5">
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: { xs: 2.25, md: 3 } }}>
              <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 0.25 }}>
                Series macroeconómicas (BCCh / INE)
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
                Selecciona una fila para abrir su serie histórica
              </Typography>

              <Box sx={{ fontVariantNumeric: 'tabular-nums' }}>
                {indicators.map((ind) => (
                  <Box
                    key={ind.code}
                    onClick={() => onInspectIndicator(ind.code)}
                    sx={{
                      py: 1.25,
                      borderBottom: '1px solid #ebe8e0',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'baseline',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#faf9f5' },
                    }}
                  >
                    <Box sx={{ pr: 2 }}>
                      <Typography variant="body2" sx={{ fontWeight: 600 }}>
                        {ind.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {ind.impactDescription}
                      </Typography>
                    </Box>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}
                    >
                      {ind.formattedValue}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </CardContent>
          </Card>
        </div>
      </div>
    </Box>
  );
}
