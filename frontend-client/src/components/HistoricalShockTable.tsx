import { MagnifyingGlass, Minus, Plus } from '@phosphor-icons/react';
import { FoodItemIcon } from './FoodItemIcon';
import {
  Box,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Rating,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TableSortLabel,
  TextField,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import type { FoodPriceItemDto } from '../types/costOfLiving.types';

export interface HistoricalShockTableProps {
  region: string;
  baseYear: number;
  channelMode: 'supermarket' | 'fair';
  items: FoodPriceItemDto[];
  cart: Record<string, number>;
  source: 'live' | 'fallback';
  onIncrement: (id: string) => void;
  onDecrement: (id: string) => void;
  onInspectProduct: (item: FoodPriceItemDto) => void;
}

type SortKey = 'surge' | 'priceNow' | 'savings' | 'product';
type SeverityFilter = 'all' | 'extreme140' | 'double100' | 'under100';
type PriceCapFilter = 'all' | 'under1500' | 'under2500' | 'under5000';

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

function getYearPrice(
  item: FoodPriceItemDto,
  year: number,
  channelMode: 'supermarket' | 'fair',
): number {
  const pt = item.yearlyHistory.find((p) => p.year === year);
  if (!pt) return item.supermarketAvg;
  if (channelMode === 'fair' && pt.fairPrice !== null) return pt.fairPrice;
  return pt.supermarketPrice;
}

export function HistoricalShockTable({
  region,
  baseYear,
  channelMode,
  items,
  cart,
  source,
  onIncrement,
  onDecrement,
  onInspectProduct,
}: HistoricalShockTableProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [channelFilter, setChannelFilter] = useState<string>('all');
  const [severityFilter, setSeverityFilter] = useState<SeverityFilter>('all');
  const [priceCapFilter, setPriceCapFilter] = useState<PriceCapFilter>('all');

  const [sortBy, setSortBy] = useState<SortKey>('surge');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');

  const categories = useMemo(
    () => Array.from(new Set(items.map((i) => i.category))).sort(),
    [items],
  );

  const handleSort = (key: SortKey) => {
    if (sortBy === key) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(key);
      setSortDir(key === 'product' ? 'asc' : 'desc');
    }
  };

  const resetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setChannelFilter('all');
    setSeverityFilter('all');
    setPriceCapFilter('all');
  };

  const hasActiveFilters =
    search !== '' ||
    categoryFilter !== 'all' ||
    channelFilter !== 'all' ||
    severityFilter !== 'all' ||
    priceCapFilter !== 'all';

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();

    const mapped = items
      .map((item) => {
        const pThen = getYearPrice(item, baseYear, channelMode);
        const p2019 = getYearPrice(item, 2019, channelMode);
        const p2022 = getYearPrice(item, 2022, channelMode);
        const pNow = getYearPrice(item, 2026, channelMode);
        const surge =
          pThen > 0
            ? Number((((pNow - pThen) / pThen) * 100).toFixed(1))
            : 0;

        return { item, pThen, p2019, p2022, pNow, surge };
      })
      .filter(({ item, pNow, surge }) => {
        if (
          q &&
          !item.product.toLowerCase().includes(q) &&
          !item.category.toLowerCase().includes(q)
        ) {
          return false;
        }
        if (categoryFilter !== 'all' && item.category !== categoryFilter) {
          return false;
        }
        if (channelFilter !== 'all' && item.bestChannel !== channelFilter) {
          return false;
        }
        if (severityFilter === 'extreme140' && surge < 140) {
          return false;
        }
        if (severityFilter === 'double100' && surge < 100) {
          return false;
        }
        if (severityFilter === 'under100' && surge >= 100) {
          return false;
        }
        if (priceCapFilter === 'under1500' && pNow > 1500) {
          return false;
        }
        if (priceCapFilter === 'under2500' && pNow > 2500) {
          return false;
        }
        if (priceCapFilter === 'under5000' && pNow > 5000) {
          return false;
        }
        return true;
      });

    return mapped.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'product') {
        cmp = a.item.product.localeCompare(b.item.product, 'es');
      } else if (sortBy === 'priceNow') {
        cmp = a.pNow - b.pNow;
      } else if (sortBy === 'savings') {
        cmp = a.item.savingsPercent - b.item.savingsPercent;
      } else {
        cmp = a.surge - b.surge;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [
    items,
    baseYear,
    channelMode,
    search,
    categoryFilter,
    channelFilter,
    severityFilter,
    priceCapFilter,
    sortBy,
    sortDir,
  ]);

  return (
    <Box>
      {/* Cabecera directa sin tarjeta */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ sm: 'baseline' }}
        spacing={1}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Typography variant="h4" sx={{ mb: 0.25 }}>
            Índice histórico de precios ({region})
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {rows.length} de {items.length} alimentos · Fuente{' '}
            {source === 'live' ? 'ODEPA CKAN en línea' : 'respaldo local BFF'}
          </Typography>
        </Box>

        {hasActiveFilters && (
          <Box
            component="button"
            type="button"
            onClick={resetFilters}
            sx={{
              appearance: 'none',
              background: 'none',
              border: 'none',
              p: 0,
              fontSize: '0.8rem',
              color: '#b91c1c',
              textDecoration: 'underline',
              cursor: 'pointer',
            }}
          >
            Restablecer filtros
          </Box>
        )}
      </Stack>

      {/* Fila limpia de filtros */}
      <div className="row g-2 mb-3">
        <div className="col-12 col-md-4 col-xl-3">
          <TextField
            size="small"
            fullWidth
            placeholder="Buscar producto…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            sx={{ bgcolor: '#ffffff' }}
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
        </div>

        <div className="col-6 col-md-4 col-xl-3">
          <FormControl size="small" fullWidth sx={{ bgcolor: '#ffffff' }}>
            <InputLabel>Grupo</InputLabel>
            <Select
              label="Grupo"
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              <MenuItem value="all">Todos</MenuItem>
              {categories.map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>

        <div className="col-6 col-md-4 col-xl-2">
          <FormControl size="small" fullWidth sx={{ bgcolor: '#ffffff' }}>
            <InputLabel>Canal menor precio</InputLabel>
            <Select
              label="Canal menor precio"
              value={channelFilter}
              onChange={(e) => setChannelFilter(e.target.value)}
            >
              <MenuItem value="all">Todos</MenuItem>
              <MenuItem value="Feria libre">Feria libre</MenuItem>
              <MenuItem value="Supermercado">Supermercado</MenuItem>
              <MenuItem value="Comercio local">Comercio local</MenuItem>
            </Select>
          </FormControl>
        </div>

        <div className="col-6 col-md-6 col-xl-2">
          <FormControl size="small" fullWidth sx={{ bgcolor: '#ffffff' }}>
            <InputLabel>Variación</InputLabel>
            <Select
              label="Variación"
              value={severityFilter}
              onChange={(e) =>
                setSeverityFilter(e.target.value as SeverityFilter)
              }
            >
              <MenuItem value="all">Todas</MenuItem>
              <MenuItem value="extreme140">Sobre +140%</MenuItem>
              <MenuItem value="double100">Sobre +100%</MenuItem>
              <MenuItem value="under100">Bajo +100%</MenuItem>
            </Select>
          </FormControl>
        </div>

        <div className="col-6 col-md-6 col-xl-2">
          <FormControl size="small" fullWidth sx={{ bgcolor: '#ffffff' }}>
            <InputLabel>Tope 2026</InputLabel>
            <Select
              label="Tope 2026"
              value={priceCapFilter}
              onChange={(e) =>
                setPriceCapFilter(e.target.value as PriceCapFilter)
              }
            >
              <MenuItem value="all">Sin tope</MenuItem>
              <MenuItem value="under1500">Hasta $1.500</MenuItem>
              <MenuItem value="under2500">Hasta $2.500</MenuItem>
              <MenuItem value="under5000">Hasta $5.000</MenuItem>
            </Select>
          </FormControl>
        </div>
      </div>

      {/* Tabla editorial limpia */}
      <TableContainer
        component={Paper}
        sx={{ border: '1px solid #dedbd2', borderTop: '2px solid #141413' }}
      >
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>
                <TableSortLabel
                  active={sortBy === 'product'}
                  direction={sortBy === 'product' ? sortDir : 'asc'}
                  onClick={() => handleSort('product')}
                >
                  Producto
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">{baseYear}</TableCell>
              <TableCell align="right">2019</TableCell>
              <TableCell align="right">2022</TableCell>
              <TableCell align="right">
                <TableSortLabel
                  active={sortBy === 'priceNow'}
                  direction={sortBy === 'priceNow' ? sortDir : 'desc'}
                  onClick={() => handleSort('priceNow')}
                >
                  2026
                </TableSortLabel>
              </TableCell>
              <TableCell align="right">
                <TableSortLabel
                  active={sortBy === 'surge'}
                  direction={sortBy === 'surge' ? sortDir : 'desc'}
                  onClick={() => handleSort('surge')}
                >
                  Variación
                </TableSortLabel>
              </TableCell>
              <TableCell>Canal óptimo</TableCell>
              <TableCell align="right">
                <TableSortLabel
                  active={sortBy === 'savings'}
                  direction={sortBy === 'savings' ? sortDir : 'desc'}
                  onClick={() => handleSort('savings')}
                >
                  Brecha feria
                </TableSortLabel>
              </TableCell>
              <TableCell align="center">Intensidad</TableCell>
              <TableCell align="center">Carro</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map(({ item, pThen, p2019, p2022, pNow, surge }) => {
              const qty = cart[item.id] ?? 0;

              return (
                <TableRow
                  key={item.id}
                  hover
                  selected={qty > 0}
                  onClick={() => onInspectProduct(item)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell>
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      <FoodItemIcon
                        product={item.product}
                        category={item.category}
                        size={24}
                      />{' '}
                      {item.product}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {item.unit} · {item.category}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary' }}>
                    {clp.format(pThen)}
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary' }}>
                    {clp.format(p2019)}
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary' }}>
                    {clp.format(p2022)}
                  </TableCell>
                  <TableCell align="right" sx={{ fontWeight: 700 }}>
                    {clp.format(pNow)}
                  </TableCell>
                  <TableCell
                    align="right"
                    sx={{ fontWeight: 700, color: '#b91c1c' }}
                  >
                    +{surge.toLocaleString('es-CL')}%
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={item.bestChannel}
                      size="small"
                      variant="outlined"
                      sx={{ borderColor: '#d4d1c7', color: '#3d3c38' }}
                    />
                  </TableCell>
                  <TableCell align="right" sx={{ color: 'text.secondary' }}>
                    {item.savingsPercent > 0
                      ? `−${item.savingsPercent.toLocaleString('es-CL')}%`
                      : '—'}
                  </TableCell>
                  <TableCell align="center">
                    <Rating
                      value={item.shockScore}
                      precision={0.5}
                      size="small"
                      readOnly
                      sx={{
                        color: '#141413',
                        '& .MuiRating-iconEmpty': { color: '#dedbd2' },
                      }}
                    />
                  </TableCell>
                  <TableCell
                    align="center"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Stack
                      direction="row"
                      spacing={0.5}
                      justifyContent="center"
                      alignItems="center"
                    >
                      <IconButton
                        size="small"
                        onClick={() => onDecrement(item.id)}
                        disabled={qty === 0}
                        sx={{ p: 0.35 }}
                      >
                        <Minus size={14} weight="duotone" />
                      </IconButton>
                      <Typography
                        variant="body2"
                        sx={{ fontWeight: 600, minWidth: 16 }}
                      >
                        {qty}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => onIncrement(item.id)}
                        sx={{ p: 0.35, color: '#141413' }}
                      >
                        <Plus size={14} weight="duotone" />
                      </IconButton>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}

            {rows.length === 0 && (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 5 }}>
                  <Typography variant="body2" color="text.secondary">
                    Sin resultados para los criterios seleccionados.
                  </Typography>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}
