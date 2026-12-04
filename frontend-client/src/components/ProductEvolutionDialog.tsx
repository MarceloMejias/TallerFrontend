import { X } from '@phosphor-icons/react';
import { FoodItemIcon } from './FoodItemIcon';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { FoodPriceItemDto } from '../types/costOfLiving.types';

export interface ProductEvolutionDialogProps {
  product: FoodPriceItemDto | null;
  baseYear: number;
  onAddOne: (id: string) => void;
  onClose: () => void;
}

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

export function ProductEvolutionDialog({
  product,
  baseYear,
  onAddOne,
  onClose,
}: ProductEvolutionDialogProps) {
  if (!product) {
    return null;
  }

  const firstPt = product.yearlyHistory[0];
  const lastPt = product.yearlyHistory[product.yearlyHistory.length - 1];
  const lostUnitsPerTenK =
    firstPt && lastPt
      ? Number(
          (
            firstPt.unitsPerTenThousandClp - lastPt.unitsPerTenThousandClp
          ).toFixed(1),
        )
      : 0;

  return (
    <Dialog
      open={Boolean(product)}
      onClose={onClose}
      maxWidth="md"
      fullWidth
      PaperProps={{
        sx: { borderRadius: '4px', border: '1px solid #dedbd2' },
      }}
    >
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          pb: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            <FoodItemIcon
              product={product.product}
              category={product.category}
              size={28}
            />{' '}
            {product.product} ({product.unit})
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {product.region} · +{product.decadeSurgePercent.toLocaleString('es-CL')}% acumulado (2016–2026)
          </Typography>
        </Box>
        <IconButton size="small" onClick={onClose}>
          <X size={18} weight="duotone" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: '#dedbd2' }}>
        {/* Resumen tipográfico abierto sin caja negra */}
        <div
          className="row g-0 pb-3 mb-3"
          style={{
            borderBottom: '1px solid #dedbd2',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          <div className="col-12 col-sm-4 pe-sm-3 mb-2 mb-sm-0">
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Unidades por $10.000 (2016)
            </Typography>
            <Typography sx={{ fontSize: '1.35rem', fontWeight: 700 }}>
              {firstPt?.unitsPerTenThousandClp.toLocaleString('es-CL')}
            </Typography>
          </div>

          <div
            className="col-12 col-sm-4 px-sm-3 mb-2 mb-sm-0"
            style={{ borderLeft: '1px solid #ebe8e0' }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Unidades por $10.000 (2026)
            </Typography>
            <Typography sx={{ fontSize: '1.35rem', fontWeight: 700 }}>
              {lastPt?.unitsPerTenThousandClp.toLocaleString('es-CL')}
            </Typography>
          </div>

          <div
            className="col-12 col-sm-4 ps-sm-3"
            style={{ borderLeft: '1px solid #ebe8e0' }}
          >
            <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
              Pérdida física cada $10.000
            </Typography>
            <Typography sx={{ fontSize: '1.35rem', fontWeight: 700, color: '#b91c1c' }}>
              −{lostUnitsPerTenK.toLocaleString('es-CL')} unid.
            </Typography>
          </div>
        </div>

        <TableContainer
          component={Paper}
          sx={{ maxHeight: 340, border: '1px solid #dedbd2' }}
        >
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell>Año</TableCell>
                <TableCell align="right">Supermercado</TableCell>
                <TableCell align="right">Feria libre</TableCell>
                <TableCell align="right">Alza vs. 2016</TableCell>
                <TableCell align="right">Unid. / $10.000</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {product.yearlyHistory.map((row) => {
                const base2016 =
                  product.yearlyHistory[0]?.supermarketPrice ??
                  row.supermarketPrice;
                const pctVs2016 =
                  base2016 > 0
                    ? Number(
                        (((row.supermarketPrice - base2016) / base2016) * 100).toFixed(
                          1,
                        ),
                      )
                    : 0;
                const highlight = row.year === baseYear || row.year === 2026;

                return (
                  <TableRow key={row.year} selected={highlight} hover>
                    <TableCell sx={{ fontWeight: highlight ? 700 : 400 }}>
                      {row.year}
                      {row.year === baseYear ? ' (base)' : ''}
                      {row.year === 2026 ? ' (actual)' : ''}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {clp.format(row.supermarketPrice)}
                    </TableCell>
                    <TableCell align="right" sx={{ color: 'text.secondary' }}>
                      {row.fairPrice !== null ? clp.format(row.fairPrice) : '—'}
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{
                        color: row.year === 2016 ? 'text.secondary' : '#b91c1c',
                        fontWeight: row.year === 2016 ? 400 : 600,
                      }}
                    >
                      {row.year === 2016
                        ? '—'
                        : `+${pctVs2016.toLocaleString('es-CL')}%`}
                    </TableCell>
                    <TableCell align="right">
                      {row.unitsPerTenThousandClp.toLocaleString('es-CL')}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5, justifyContent: 'space-between' }}>
        <Button variant="outlined" onClick={() => onAddOne(product.id)}>
          Agregar +1 al carro
        </Button>
        <Button variant="contained" onClick={onClose}>
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
