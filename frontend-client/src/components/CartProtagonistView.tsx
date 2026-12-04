import {
  MagnifyingGlass,
  Minus,
  Plus,
  X,
} from '@phosphor-icons/react';
import { FoodItemIcon } from './FoodItemIcon';
import {
  Box,
  Button,
  Checkbox,
  FormControlLabel,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import type {
  CartPresetId,
  CartReceiptLine,
  CartShockMetrics,
  FoodPriceItemDto,
} from '../types/costOfLiving.types';

export interface CartProtagonistViewProps {
  baseYear: number;
  channelMode: 'supermarket' | 'fair';
  confiscationMode: boolean;
  items: FoodPriceItemDto[];
  cart: Record<string, number>;
  lines: CartReceiptLine[];
  metrics: CartShockMetrics;
  onToggleConfiscation: (enabled: boolean) => void;
  onApplyPreset: (preset: CartPresetId) => void;
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onRemoveLine: (id: string) => void;
  onClearCart: () => void;
  onInspectProduct: (item: FoodPriceItemDto) => void;
}

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

const PRESETS: { id: CartPresetId; label: string }[] = [
  { id: 'once', label: 'Once' },
  { id: 'asado', label: 'Asado' },
  { id: 'universitario', label: 'Fin de mes' },
  { id: 'despensa', label: 'Despensa' },
];

function getPriceInYear(
  item: FoodPriceItemDto,
  year: number,
  channelMode: 'supermarket' | 'fair',
): number {
  const pt =
    item.yearlyHistory.find((h) => h.year === year) ?? item.yearlyHistory[0];
  if (!pt) return item.supermarketAvg;
  if (channelMode === 'fair' && pt.fairPrice !== null) return pt.fairPrice;
  return pt.supermarketPrice;
}

export function CartProtagonistView({
  baseYear,
  channelMode,
  confiscationMode,
  items,
  cart,
  lines,
  metrics,
  onToggleConfiscation,
  onApplyPreset,
  onIncrement,
  onDecrement,
  onRemoveLine,
  onClearCart,
  onInspectProduct,
}: CartProtagonistViewProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('Todos');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(items.map((i) => i.category)));
    return ['Todos', ...unique];
  }, [items]);

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter((it) => {
      const catOk =
        selectedCategory === 'Todos' || it.category === selectedCategory;
      const qOk =
        !q ||
        it.product.toLowerCase().includes(q) ||
        it.category.toLowerCase().includes(q);
      return catOk && qOk;
    });
  }, [items, search, selectedCategory]);

  return (
    <div className="row g-4 align-items-start">
      {/* HOJA PRINCIPAL (7/12): BOLETA / CARRO SIN SUB-TARJETAS */}
      <div className="col-12 col-xl-7">
        <Paper
          sx={{
            bgcolor: '#ffffff',
            border: '1px solid #dedbd2',
            borderTop: '3px solid #141413',
            p: { xs: 2.25, md: 3.25 },
          }}
        >
          {/* Encabezado editorial seco */}
          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            justifyContent="space-between"
            alignItems={{ sm: 'baseline' }}
            spacing={1}
            sx={{ pb: 2, borderBottom: '1px solid #dedbd2' }}
          >
            <Box>
              <Typography variant="h5" sx={{ fontWeight: 700 }}>
                Carro de compras ({metrics.totalItemsCount}{' '}
                {metrics.totalItemsCount === 1 ? 'unidad' : 'unidades'})
              </Typography>
              <Typography variant="caption" color="text.secondary">
                Comparativa misma compra en {baseYear} vs. 2026 · Canal{' '}
                {channelMode === 'supermarket' ? 'Supermercado' : 'Feria libre'}
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
              {PRESETS.map((p) => (
                <Box
                  key={p.id}
                  component="button"
                  type="button"
                  onClick={() => onApplyPreset(p.id)}
                  sx={{
                    appearance: 'none',
                    background: 'none',
                    border: 'none',
                    p: 0,
                    fontSize: '0.76rem',
                    color: '#66645e',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px',
                    cursor: 'pointer',
                    '&:hover': { color: '#141413' },
                  }}
                >
                  {p.label}
                </Box>
              ))}
              {lines.length > 0 && (
                <Box
                  component="button"
                  type="button"
                  onClick={onClearCart}
                  sx={{
                    appearance: 'none',
                    background: 'none',
                    border: 'none',
                    p: 0,
                    ml: 1,
                    fontSize: '0.76rem',
                    color: '#b91c1c',
                    cursor: 'pointer',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  Vaciar
                </Box>
              )}
            </Stack>
          </Stack>

          {/* Franja de 4 cifras clave separadas por líneas finas */}
          <div
            className="row g-0 py-3"
            style={{
              borderBottom: '1px solid #dedbd2',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            <div className="col-6 col-sm-3 pe-2 mb-2 mb-sm-0">
              <Typography
                variant="caption"
                sx={{ color: '#66645e', display: 'block', fontSize: '0.7rem' }}
              >
                Costo en {baseYear}
              </Typography>
              <Typography sx={{ fontSize: '1.25rem', fontWeight: 500, color: '#57554f' }}>
                {clp.format(metrics.totalThenClp)}
              </Typography>
            </div>

            <div
              className="col-6 col-sm-3 px-sm-3 mb-2 mb-sm-0"
              style={{ borderLeft: '1px solid #ebe8e0' }}
            >
              <Typography
                variant="caption"
                sx={{ color: '#66645e', display: 'block', fontSize: '0.7rem' }}
              >
                Costo hoy (2026)
              </Typography>
              <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, color: '#141413' }}>
                {clp.format(metrics.totalNowClp)}
              </Typography>
            </div>

            <div
              className="col-6 col-sm-3 px-sm-3"
              style={{ borderLeft: '1px solid #ebe8e0' }}
            >
              <Typography
                variant="caption"
                sx={{ color: '#66645e', display: 'block', fontSize: '0.7rem' }}
              >
                Alza carro vs. IPC
              </Typography>
              <Typography sx={{ fontSize: '1.15rem', fontWeight: 700, color: '#b91c1c' }}>
                +{metrics.cartInflationPercent.toLocaleString('es-CL')}%
              </Typography>
              <Typography variant="caption" sx={{ color: '#66645e', fontSize: '0.68rem' }}>
                IPC INE: +{metrics.officialIpcPercent.toLocaleString('es-CL')}% (
                {metrics.realityGapMultiplier.toLocaleString('es-CL')}×)
              </Typography>
            </div>

            <div
              className="col-6 col-sm-3 ps-sm-3"
              style={{ borderLeft: '1px solid #ebe8e0' }}
            >
              <Typography
                variant="caption"
                sx={{ color: '#66645e', display: 'block', fontSize: '0.7rem' }}
              >
                No alcanzan hoy
              </Typography>
              <Typography sx={{ fontSize: '1.15rem', fontWeight: 700, color: '#141413' }}>
                {metrics.confiscatedUnitsCount} de {metrics.totalItemsCount}
              </Typography>
              <Typography variant="caption" sx={{ color: '#66645e', fontSize: '0.68rem' }}>
                con presupuesto {baseYear}
              </Typography>
            </div>
          </div>

          {/* Control sobrio de corte presupuestario */}
          <Box
            sx={{
              py: 1,
              borderBottom: '1px solid #141413',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1,
            }}
          >
            <FormControlLabel
              control={
                <Checkbox
                  size="small"
                  checked={confiscationMode}
                  onChange={(e) => onToggleConfiscation(e.target.checked)}
                  sx={{
                    p: 0.5,
                    mr: 0.5,
                    color: '#66645e',
                    '&.Mui-checked': { color: '#b91c1c' },
                  }}
                />
              }
              label={
                <Typography variant="caption" sx={{ color: '#3d3c38', fontWeight: 500 }}>
                  Tachar lo que queda fuera si pago hoy solo con los{' '}
                  <strong>{clp.format(metrics.totalThenClp)}</strong> de {baseYear}
                </Typography>
              }
              sx={{ m: 0 }}
            />

            <Typography
              variant="caption"
              sx={{
                color: '#66645e',
                textTransform: 'uppercase',
                letterSpacing: '0.05em',
                fontSize: '0.66rem',
              }}
            >
              Detalle de líneas
            </Typography>
          </Box>

          {/* Filas limpias de productos (cero tarjetas individuales) */}
          {lines.length === 0 ? (
            <Box sx={{ py: 7, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                No hay productos en la boleta. Selecciona alimentos en el índice derecho o carga una canasta base.
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={() => onApplyPreset('once')}
              >
                Cargar canasta de ejemplo
              </Button>
            </Box>
          ) : (
            <Box>
              {lines.map((line) => {
                const confiscated =
                  confiscationMode && line.confiscatedAtCheckout;
                const baseSharePct = Math.min(
                  100,
                  Math.max(
                    12,
                    Math.round(
                      (line.lineThen / Math.max(1, line.lineNow)) * 100,
                    ),
                  ),
                );

                return (
                  <Box
                    key={line.item.id}
                    sx={{
                      py: 1.5,
                      borderBottom: '1px solid #ebe8e0',
                      opacity: confiscated ? 0.68 : 1,
                    }}
                  >
                    <div className="row g-2 align-items-center">
                      {/* Producto */}
                      <div className="col-12 col-sm-5">
                        <Stack direction="row" spacing={1.25} alignItems="baseline">
                          <FoodItemIcon
                            product={line.item.product}
                            category={line.item.category}
                            size={24}
                          />
                          <Box sx={{ minWidth: 0 }}>
                            <Typography
                              variant="body2"
                              onClick={() => onInspectProduct(line.item)}
                              sx={{
                                fontWeight: 600,
                                cursor: 'pointer',
                                textDecoration: confiscated
                                  ? 'line-through'
                                  : 'none',
                                color: confiscated ? '#b91c1c' : '#141413',
                                '&:hover': { textDecoration: 'underline' },
                              }}
                            >
                              {line.item.product}
                            </Typography>
                            <Typography
                              variant="caption"
                              sx={{ color: '#66645e', display: 'block' }}
                            >
                              {line.item.unit} · {clp.format(line.unitNow)} c/u
                              {confiscated && (
                                <Box
                                  component="span"
                                  sx={{
                                    ml: 1,
                                    color: '#b91c1c',
                                    fontWeight: 700,
                                    letterSpacing: '0.03em',
                                  }}
                                >
                                  · SIN SALDO
                                </Box>
                              )}
                            </Typography>
                          </Box>
                        </Stack>
                      </div>

                      {/* Comparación lineal sobria */}
                      <div
                        className="col-7 col-sm-4"
                        style={{ fontVariantNumeric: 'tabular-nums' }}
                      >
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="baseline"
                        >
                          <Typography
                            variant="caption"
                            sx={{ color: '#85827a', textDecoration: 'line-through' }}
                          >
                            {clp.format(line.lineThen)}
                          </Typography>
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: '#141413' }}
                          >
                            {clp.format(line.lineNow)}
                          </Typography>
                        </Stack>

                        <Box
                          sx={{
                            height: 3,
                            bgcolor: '#b91c1c',
                            display: 'flex',
                            my: 0.45,
                          }}
                        >
                          <Box
                            sx={{
                              width: `${baseSharePct}%`,
                              bgcolor: '#8f8c84',
                            }}
                          />
                        </Box>

                        <Stack direction="row" justifyContent="space-between">
                          <Typography
                            variant="caption"
                            sx={{ color: '#66645e', fontSize: '0.68rem' }}
                          >
                            +{clp.format(line.lineDeltaClp)}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              color: '#b91c1c',
                              fontWeight: 600,
                              fontSize: '0.68rem',
                            }}
                          >
                            +{line.lineSurgePercent.toLocaleString('es-CL')}%
                          </Typography>
                        </Stack>
                      </div>

                      {/* Contador minimalista */}
                      <div className="col-5 col-sm-3">
                        <Stack
                          direction="row"
                          spacing={0.5}
                          justifyContent="flex-end"
                          alignItems="center"
                        >
                          <IconButton
                            size="small"
                            onClick={() => onDecrement(line.item.id)}
                            sx={{
                              width: 24,
                              height: 24,
                              border: '1px solid #dedbd2',
                              borderRadius: '3px',
                            }}
                          >
                            <Minus size={13} weight="duotone" />
                          </IconButton>
                          <Typography
                            variant="body2"
                            sx={{
                              fontWeight: 600,
                              minWidth: 22,
                              textAlign: 'center',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {line.qty}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => onIncrement(line.item.id)}
                            sx={{
                              width: 24,
                              height: 24,
                              border: '1px solid #dedbd2',
                              borderRadius: '3px',
                            }}
                          >
                            <Plus size={13} weight="duotone" />
                          </IconButton>
                          <Tooltip title="Quitar línea">
                            <IconButton
                              size="small"
                              onClick={() => onRemoveLine(line.item.id)}
                              sx={{ width: 22, height: 22, color: '#9c988e', ml: 0.25 }}
                            >
                              <X size={13} weight="duotone" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </div>
                    </div>
                  </Box>
                );
              })}
            </Box>
          )}

          {/* Nota al pie con fuentes comprobables */}
          {lines.length > 0 && (
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              spacing={1}
              sx={{
                pt: 2,
                mt: 0.5,
                borderTop: '2px solid #141413',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <Typography variant="caption" color="text.secondary">
                Equivalencia en UF:{' '}
                <strong>
                  {metrics.totalThenUf.toLocaleString('es-CL', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  UF
                </strong>{' '}
                ({baseYear}) →{' '}
                <strong>
                  {metrics.totalNowUf.toLocaleString('es-CL', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}{' '}
                  UF
                </strong>{' '}
                (2026)
              </Typography>

              <Typography variant="caption" color="text.secondary">
                Equivale a{' '}
                <strong>
                  {metrics.hoursMinWageNow.toLocaleString('es-CL', {
                    maximumFractionDigits: 1,
                  })}{' '}
                  h
                </strong>{' '}
                de sueldo mínimo (
                <a
                  href={metrics.currentMinWageBcnUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ color: '#141413', textDecoration: 'underline' }}
                >
                  {metrics.currentMinWageLaw}
                </a>
                : {clp.format(metrics.currentMinWageClp)}, {metrics.currentWeeklyHours}h ={' '}
                {clp.format(metrics.currentHourlyWageClp)}/h)
              </Typography>
            </Stack>
          )}
        </Paper>
      </div>

      {/* COLUMNA DERECHA (5/12): ÍNDICE LIMPIO DE PRODUCTOS ODEPA */}
      <div className="col-12 col-xl-5">
        <Paper
          sx={{
            bgcolor: '#ffffff',
            border: '1px solid #dedbd2',
            p: { xs: 2, md: 2.75 },
          }}
        >
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="baseline"
            sx={{ mb: 1.5 }}
          >
            <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 700 }}>
              Catálogo ODEPA
            </Typography>
            <Typography variant="caption" color="text.secondary">
              {filteredCatalog.length} ítems · clic en nombre para serie
            </Typography>
          </Stack>

          <TextField
            size="small"
            fullWidth
            placeholder="Filtrar catálogo…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ mb: 1.5 }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <MagnifyingGlass size={18} weight="duotone" />
                  </InputAdornment>
                ),
              },
            }}
          />

          {/* Pestañas tipográficas limpias en vez de nube de chips redondeados */}
          <Box
            sx={{
              display: 'flex',
              gap: 1.5,
              overflowX: 'auto',
              pb: 1,
              mb: 1,
              borderBottom: '1px solid #dedbd2',
            }}
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <Box
                  key={cat}
                  component="button"
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  sx={{
                    appearance: 'none',
                    background: 'none',
                    border: 'none',
                    p: 0,
                    pb: 0.5,
                    whiteSpace: 'nowrap',
                    fontSize: '0.75rem',
                    fontWeight: active ? 700 : 400,
                    color: active ? '#141413' : '#66645e',
                    borderBottom: active
                      ? '2px solid #141413'
                      : '2px solid transparent',
                    cursor: 'pointer',
                    '&:hover': { color: '#141413' },
                  }}
                >
                  {cat}
                </Box>
              );
            })}
          </Box>

          <Box
            sx={{
              maxHeight: { xl: 'calc(100vh - 265px)' },
              minHeight: 360,
              overflowY: 'auto',
            }}
          >
            {filteredCatalog.map((item) => {
              const qty = cart[item.id] ?? 0;
              const pThen = getPriceInYear(item, baseYear, channelMode);
              const pNow = getPriceInYear(item, 2026, channelMode);
              const surge =
                pThen > 0
                  ? Number((((pNow - pThen) / pThen) * 100).toFixed(1))
                  : 0;

              return (
                <Box
                  key={item.id}
                  sx={{
                    py: 1.1,
                    px: 0.75,
                    borderBottom: '1px solid #f0ede6',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 1,
                    bgcolor: qty > 0 ? '#faf9f5' : 'transparent',
                    '&:hover': { bgcolor: '#faf9f5' },
                  }}
                >
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="body2"
                      noWrap
                      onClick={() => onInspectProduct(item)}
                      sx={{
                        fontWeight: qty > 0 ? 700 : 500,
                        cursor: 'pointer',
                        '&:hover': { textDecoration: 'underline' },
                      }}
                    >
                      <FoodItemIcon
                        product={item.product}
                        category={item.category}
                        size={24}
                      />{' '}
                      {item.product}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{
                        color: '#66645e',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {item.unit} · {clp.format(pThen)} →{' '}
                      <strong style={{ color: '#141413' }}>{clp.format(pNow)}</strong>{' '}
                      <span style={{ color: '#b91c1c' }}>
                        (+{surge.toLocaleString('es-CL')}%)
                      </span>
                    </Typography>
                  </Box>

                  <Button
                    size="small"
                    variant={qty > 0 ? 'contained' : 'outlined'}
                    color="primary"
                    onClick={() => onIncrement(item.id)}
                    sx={{
                      minWidth: 44,
                      px: 1,
                      py: 0.3,
                      fontSize: '0.75rem',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {qty > 0 ? `+ (${qty})` : '+'}
                  </Button>
                </Box>
              );
            })}
          </Box>
        </Paper>
      </div>
    </div>
  );
}
