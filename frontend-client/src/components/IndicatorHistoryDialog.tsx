import { X } from '@phosphor-icons/react';
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import type { IndicatorHistoryDto } from '../types/costOfLiving.types';

export interface IndicatorHistoryDialogProps {
  open: boolean;
  loading: boolean;
  history: IndicatorHistoryDto | null;
  onClose: () => void;
}

export function IndicatorHistoryDialog({
  open,
  loading,
  history,
  onClose,
}: IndicatorHistoryDialogProps) {
  return (
    <Dialog
      open={open}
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
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          pb: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 700 }}>
            {history ? history.name : 'Consultando serie…'}
          </Typography>
          {history && (
            <Typography variant="caption" color="text.secondary">
              Fuente: {history.providerLabel} · Unidad: {history.unit}
            </Typography>
          )}
        </Box>
        <IconButton size="small" onClick={onClose} aria-label="Cerrar">
          <X size={18} weight="duotone" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ borderColor: '#dedbd2' }}>
        {loading || !history ? (
          <Stack
            alignItems="center"
            justifyContent="center"
            spacing={1.5}
            sx={{ py: 6 }}
          >
            <CircularProgress size={24} />
            <Typography variant="body2" color="text.secondary">
              Obteniendo registros desde el BFF…
            </Typography>
          </Stack>
        ) : (
          <Box>
            <div
              className="row g-0 pb-3 mb-3"
              style={{
                borderBottom: '1px solid #dedbd2',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              <div className="col-6 col-sm-3 pe-2 mb-2 mb-sm-0">
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Último valor
                </Typography>
                <Typography sx={{ fontSize: '1.15rem', fontWeight: 700 }}>
                  {history.formattedCurrentValue}
                </Typography>
              </div>
              <div
                className="col-6 col-sm-3 px-sm-3 mb-2 mb-sm-0"
                style={{ borderLeft: '1px solid #ebe8e0' }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Promedio
                </Typography>
                <Typography sx={{ fontSize: '1.15rem', fontWeight: 600 }}>
                  {history.formattedAverage}
                </Typography>
              </div>
              <div
                className="col-6 col-sm-3 px-sm-3"
                style={{ borderLeft: '1px solid #ebe8e0' }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Mínimo
                </Typography>
                <Typography sx={{ fontSize: '1.15rem', fontWeight: 600 }}>
                  {history.formattedMin}
                </Typography>
              </div>
              <div
                className="col-6 col-sm-3 ps-sm-3"
                style={{ borderLeft: '1px solid #ebe8e0' }}
              >
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>
                  Máximo
                </Typography>
                <Typography sx={{ fontSize: '1.15rem', fontWeight: 600 }}>
                  {history.formattedMax}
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
                    <TableCell>Fecha</TableCell>
                    <TableCell align="right">Valor</TableCell>
                    <TableCell align="right">Diferencia previa</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {history.points.map((pt) => {
                    const delta = pt.deltaFromPrev;
                    return (
                      <TableRow key={pt.isoDate} hover>
                        <TableCell>{pt.dateLabel}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600 }}>
                          {pt.formattedValue}
                        </TableCell>
                        <TableCell
                          align="right"
                          sx={{
                            color:
                              delta !== null && delta > 0
                                ? '#b91c1c'
                                : 'text.secondary',
                          }}
                        >
                          {delta === null
                            ? '—'
                            : `${delta > 0 ? '+' : ''}${delta.toLocaleString('es-CL')}`}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 1.5 }}>
        <Button onClick={onClose} variant="contained">
          Cerrar
        </Button>
      </DialogActions>
    </Dialog>
  );
}
