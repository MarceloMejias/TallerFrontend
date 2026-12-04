import {
  Box,
  Card,
  CardContent,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import type { FoodPriceItemDto } from '../types/costOfLiving.types';
import { FoodItemIcon } from './FoodItemIcon';

export interface BanknoteShrinkViewProps {
  baseYear: number;
  channelMode: 'supermarket' | 'fair';
  items: FoodPriceItemDto[];
  cart: Record<string, number>;
  onInspectProduct: (item: FoodPriceItemDto) => void;
}

type BillDenomination = 5000 | 10000 | 20000;

const BILLS: {
  amount: BillDenomination;
  hero: string;
  label: string;
}[] = [
  { amount: 5000, hero: 'Gabriela Mistral', label: '$5.000' },
  { amount: 10000, hero: 'Arturo Prat', label: '$10.000' },
  { amount: 20000, hero: 'Andrés Bello', label: '$20.000' },
];

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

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

export function BanknoteShrinkView({
  baseYear,
  channelMode,
  items,
  cart,
  onInspectProduct,
}: BanknoteShrinkViewProps) {
  const [bill, setBill] = useState<BillDenomination>(10000);
  const [scope, setScope] = useState<'cart' | 'all'>('all');

  const activeBill = BILLS.find((b) => b.amount === bill) ?? BILLS[1];

  const displayItems = useMemo(() => {
    const filtered =
      scope === 'cart'
        ? items.filter((it) => (cart[it.id] ?? 0) > 0)
        : items;
    return filtered.length > 0 ? filtered : items;
  }, [items, cart, scope]);

  return (
    <Box>
      {/* Texto limpio directamente sobre el papel de fondo */}
      <Box sx={{ mb: 3, pb: 2, borderBottom: '2px solid #141413' }}>
        <div className="row g-3 align-items-end">
          <div className="col-12 col-lg-7">
            <Typography variant="h4" sx={{ mb: 0.5 }}>
              Poder de compra de {activeBill.label} ({baseYear} vs. 2026)
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Unidades físicas que compraba un billete de {activeBill.label} ({activeBill.hero}) en {baseYear} frente a hoy. Las figuras tachadas representan la fracción perdida por inflación.
            </Typography>
          </div>

          <div className="col-12 col-lg-5">
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              spacing={1}
              justifyContent={{ lg: 'flex-end' }}
            >
              <ToggleButtonGroup
                exclusive
                size="small"
                value={bill}
                onChange={(_, val) => {
                  if (val) setBill(val);
                }}
                sx={{
                  bgcolor: '#ffffff',
                  '& .MuiToggleButton-root': {
                    px: 1.75,
                    fontSize: '0.78rem',
                    fontVariantNumeric: 'tabular-nums',
                    borderColor: '#dedbd2',
                    '&.Mui-selected': {
                      bgcolor: '#141413',
                      color: '#ffffff',
                      fontWeight: 700,
                      '&:hover': { bgcolor: '#292826' },
                    },
                  },
                }}
              >
                {BILLS.map((b) => (
                  <ToggleButton key={b.amount} value={b.amount}>
                    {b.label}
                  </ToggleButton>
                ))}
              </ToggleButtonGroup>

              <ToggleButtonGroup
                exclusive
                size="small"
                value={scope}
                onChange={(_, val) => {
                  if (val) setScope(val);
                }}
                sx={{
                  bgcolor: '#ffffff',
                  '& .MuiToggleButton-root': {
                    px: 1.5,
                    fontSize: '0.78rem',
                    textTransform: 'none',
                    borderColor: '#dedbd2',
                    '&.Mui-selected': {
                      bgcolor: '#141413',
                      color: '#ffffff',
                      fontWeight: 700,
                      '&:hover': { bgcolor: '#292826' },
                    },
                  },
                }}
              >
                <ToggleButton value="all">Catálogo</ToggleButton>
                <ToggleButton value="cart">Mi carro</ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </div>
        </div>
      </Box>

      {/* Grilla limpia sin sub-cajas grises ni badges chillones */}
      <div className="row g-3" style={{ fontVariantNumeric: 'tabular-nums' }}>
        {displayItems.map((item) => {
          const pThen = getPriceInYear(item, baseYear, channelMode);
          const pNow = getPriceInYear(item, 2026, channelMode);

          const exactThen = pThen > 0 ? bill / pThen : 0;
          const exactNow = pNow > 0 ? bill / pNow : 0;
          const lostExact = Math.max(0, exactThen - exactNow);
          const lostPercent =
            exactThen > 0 ? Math.round((lostExact / exactThen) * 100) : 0;

          const visualScale = exactThen > 24 ? 24 / exactThen : 1;
          const totalIcons = Math.max(1, Math.round(exactThen * visualScale));
          const survivingIcons = Math.min(
            totalIcons,
            Math.max(0, Math.round(exactNow * visualScale)),
          );
          const ghostIcons = Math.max(0, totalIcons - survivingIcons);

          return (
            <div key={item.id} className="col-12 col-md-6 col-xxl-4">
              <Card
                onClick={() => onInspectProduct(item)}
                sx={{
                  height: '100%',
                  cursor: 'pointer',
                  '&:hover': { borderColor: '#141413' },
                }}
              >
                <CardContent sx={{ p: 2.25 }}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="baseline"
                    spacing={1}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                      {item.product}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: '#b91c1c', fontWeight: 700, whiteSpace: 'nowrap' }}
                    >
                      −{lostPercent}% unidades
                    </Typography>
                  </Stack>

                  <Typography variant="caption" color="text.secondary">
                    {item.unit} · {baseYear}: {clp.format(pThen)} → 2026:{' '}
                    <strong style={{ color: '#141413' }}>{clp.format(pNow)}</strong>
                  </Typography>

                  {/* Figuras sobre fondo limpio separado por reglas */}
                  <Box
                    sx={{
                      py: 1.75,
                      my: 1.5,
                      minHeight: 64,
                      borderTop: '1px solid #ebe8e0',
                      borderBottom: '1px solid #ebe8e0',
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 0.65,
                      alignItems: 'center',
                    }}
                  >
                    {Array.from({ length: survivingIcons }).map((_, idx) => (
                      <Tooltip key={`live-${idx}`} title="Alcanza hoy">
                        <FoodItemIcon
                          product={item.product}
                          category={item.category}
                          size={30}
                        />
                      </Tooltip>
                    ))}

                    {Array.from({ length: ghostIcons }).map((_, idx) => (
                      <Tooltip
                        key={`ghost-${idx}`}
                        title={`Perdido desde ${baseYear}`}
                      >
                        <Box
                          component="span"
                          sx={{
                            fontSize: '1.25rem',
                            lineHeight: 1,
                            filter: 'grayscale(100%)',
                            opacity: 0.22,
                            position: 'relative',
                            '&::after': {
                              content: '""',
                              position: 'absolute',
                              left: 0,
                              right: 0,
                              top: '50%',
                              height: '1.5px',
                              bgcolor: '#b91c1c',
                              transform: 'rotate(-18deg)',
                            },
                          }}
                        >
                          <FoodItemIcon
                            product={item.product}
                            category={item.category}
                            size={30}
                          />
                        </Box>
                      </Tooltip>
                    ))}

                    {survivingIcons === 0 && (
                      <Typography
                        variant="caption"
                        sx={{ color: '#b91c1c', fontWeight: 600 }}
                      >
                        Con {activeBill.label} no alcanza 1 unidad completa hoy.
                      </Typography>
                    )}
                  </Box>

                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="caption" color="text.secondary">
                      {baseYear}:{' '}
                      <strong style={{ color: '#141413' }}>
                        {exactThen.toLocaleString('es-CL', { maximumFractionDigits: 1 })}
                      </strong>
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      2026:{' '}
                      <strong style={{ color: '#141413' }}>
                        {exactNow.toLocaleString('es-CL', { maximumFractionDigits: 1 })}
                      </strong>{' '}
                      (−{lostExact.toLocaleString('es-CL', { maximumFractionDigits: 1 })})
                    </Typography>
                  </Stack>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>
    </Box>
  );
}
