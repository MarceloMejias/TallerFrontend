import { ArrowSquareOut } from '@phosphor-icons/react';
import {
  Box,
  Button,
  CircularProgress,
  FormControl,
  InputLabel,
  Link,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import type {
  SourceProbeParams,
  SourceProbeResultDto,
  SourceProbeTarget,
  SourcesCatalogDto,
} from '../types/costOfLiving.types';

export interface SourcesPlaygroundViewProps {
  catalog: SourcesCatalogDto | null;
  availableRegions: string[];
  selectedRegion: string;
  probeResult: SourceProbeResultDto | null;
  probeLoading: boolean;
  onRunProbe: (params: SourceProbeParams) => void;
}

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

const PROBE_TARGETS: {
  value: SourceProbeTarget;
  label: string;
  helper: string;
}[] = [
  {
    value: 'odepa-datastore',
    label: 'ODEPA CKAN — Precios al consumidor por año y región (datastore_search)',
    helper:
      'Consulta cualquiera de los recursos anuales 2016–2026 de datos.odepa.gob.cl y compara el JSON crudo frente al DTO limpio.',
  },
  {
    value: 'odepa-packages',
    label: 'ODEPA CKAN — Metadatos y UUIDs publicados (package_search)',
    helper:
      'Lista los recursos anuales activos en el portal de datos abiertos del Ministerio de Agricultura.',
  },
  {
    value: 'bcch-summary',
    label: 'BCCh / INE — Resumen diario de indicadores',
    helper:
      'Obtiene UF, Dólar observado, UTM e IPC vigentes y muestra la normalización del BFF.',
  },
  {
    value: 'bcch-indicator',
    label: 'BCCh / INE — Serie histórica por código',
    helper:
      'Consulta los últimos registros de UF, Dólar, UTM, Euro, IPC o TPM.',
  },
  {
    value: 'bcch-date',
    label: 'BCCh — Valor exacto en fecha específica',
    helper:
      'Consulta el valor histórico para una fecha puntual en formato DD-MM-YYYY.',
  },
];

const INDICATOR_OPTIONS = [
  { code: 'uf', label: 'UF — Unidad de Fomento' },
  { code: 'dolar', label: 'Dólar observado' },
  { code: 'ipc', label: 'IPC mensual (INE)' },
  { code: 'utm', label: 'UTM — Unidad Tributaria Mensual' },
  { code: 'euro', label: 'Euro' },
  { code: 'tpm', label: 'TPM — Tasa Política Monetaria' },
];

export function SourcesPlaygroundView({
  catalog,
  availableRegions,
  selectedRegion,
  probeResult,
  probeLoading,
  onRunProbe,
}: SourcesPlaygroundViewProps) {
  const [target, setTarget] = useState<SourceProbeTarget>('odepa-datastore');
  const [year, setYear] = useState<number>(2026);
  const [region, setRegion] = useState<string>(selectedRegion);
  const [code, setCode] = useState<string>('uf');
  const [limit, setLimit] = useState<number>(3);
  const [probeDate, setProbeDate] = useState<Dayjs | null>(
    dayjs('2018-05-15'),
  );

  const selectedTargetInfo =
    PROBE_TARGETS.find((t) => t.value === target) ?? PROBE_TARGETS[0];

  const handleExecute = () => {
    onRunProbe({
      target,
      year: target === 'odepa-datastore' ? year : undefined,
      region: target === 'odepa-datastore' ? region : undefined,
      code:
        target === 'bcch-indicator' || target === 'bcch-date'
          ? code
          : undefined,
      date:
        target === 'bcch-date' && probeDate?.isValid()
          ? probeDate.format('YYYY-MM-DD')
          : undefined,
      limit,
    });
  };

  return (
    <Box>
      {/* Cabecera directa */}
      <Box sx={{ mb: 3.5, pb: 2, borderBottom: '2px solid #141413' }}>
        <Typography variant="h4" sx={{ mb: 0.5 }}>
          Fuentes de datos y laboratorio de APIs
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Verificación en tiempo real de las consultas ejecutadas por el BFF hacia portales públicos y registro legal auditable del sueldo mínimo en Chile.
        </Typography>
      </Box>

      {/* 1. CONSOLA DE PRUEBAS EN VIVO */}
      <Paper
        sx={{
          p: { xs: 2.25, md: 3 },
          mb: 4,
          border: '1px solid #dedbd2',
          bgcolor: '#ffffff',
        }}
      >
        <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 0.25 }}>
          1. Probador de endpoints (vía NestJS BFF)
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 2 }}>
          {selectedTargetInfo.helper}
        </Typography>

        <div className="row g-2 align-items-center mb-3">
          <div className="col-12 col-lg-5">
            <FormControl size="small" fullWidth>
              <InputLabel>Consulta</InputLabel>
              <Select
                label="Consulta"
                value={target}
                onChange={(e) =>
                  setTarget(e.target.value as SourceProbeTarget)
                }
              >
                {PROBE_TARGETS.map((t) => (
                  <MenuItem key={t.value} value={t.value}>
                    {t.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </div>

          {target === 'odepa-datastore' && (
            <>
              <div className="col-6 col-sm-3 col-lg-2">
                <FormControl size="small" fullWidth>
                  <InputLabel>Año CSV</InputLabel>
                  <Select
                    label="Año CSV"
                    value={year}
                    onChange={(e) => setYear(Number(e.target.value))}
                  >
                    {(
                      catalog?.odepaResourcesByYear ?? [
                        { year: 2026, resourceId: '' },
                        { year: 2022, resourceId: '' },
                        { year: 2019, resourceId: '' },
                        { year: 2016, resourceId: '' },
                      ]
                    ).map((r) => (
                      <MenuItem key={r.year} value={r.year}>
                        {r.year}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>

              <div className="col-6 col-sm-5 col-lg-3">
                <FormControl size="small" fullWidth>
                  <InputLabel>Región</InputLabel>
                  <Select
                    label="Región"
                    value={
                      availableRegions.includes(region)
                        ? region
                        : (availableRegions[0] ?? region)
                    }
                    onChange={(e) => setRegion(e.target.value)}
                  >
                    {availableRegions.map((reg) => (
                      <MenuItem key={reg} value={reg}>
                        {reg}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </div>
            </>
          )}

          {(target === 'bcch-indicator' || target === 'bcch-date') && (
            <div className="col-6 col-sm-4 col-lg-3">
              <FormControl size="small" fullWidth>
                <InputLabel>Indicador</InputLabel>
                <Select
                  label="Indicador"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                >
                  {INDICATOR_OPTIONS.map((opt) => (
                    <MenuItem key={opt.code} value={opt.code}>
                      {opt.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </div>
          )}

          {target === 'bcch-date' && (
            <div className="col-6 col-sm-4 col-lg-2">
              <DatePicker
                label="Fecha"
                value={probeDate}
                minDate={dayjs('2016-01-01')}
                maxDate={dayjs()}
                format="DD/MM/YYYY"
                onChange={(d) => setProbeDate(d)}
                slotProps={{
                  textField: { size: 'small', fullWidth: true },
                }}
              />
            </div>
          )}

          {(target === 'odepa-datastore' || target === 'bcch-indicator') && (
            <div className="col-6 col-sm-2 col-lg-1">
              <FormControl size="small" fullWidth>
                <InputLabel>Filas</InputLabel>
                <Select
                  label="Filas"
                  value={limit}
                  onChange={(e) => setLimit(Number(e.target.value))}
                >
                  <MenuItem value={3}>3</MenuItem>
                  <MenuItem value={5}>5</MenuItem>
                  <MenuItem value={10}>10</MenuItem>
                </Select>
              </FormControl>
            </div>
          )}

          <div className="col-12 col-sm-auto ms-lg-auto">
            <Button
              variant="contained"
              color="primary"
              fullWidth
              disabled={probeLoading}
              onClick={handleExecute}
              startIcon={
                probeLoading ? (
                  <CircularProgress size={14} color="inherit" />
                ) : undefined
              }
              sx={{ px: 2.5, py: 0.85 }}
            >
              {probeLoading ? 'Consultando…' : 'Ejecutar consulta'}
            </Button>
          </div>
        </div>

        {probeResult ? (
          <Box sx={{ pt: 2, borderTop: '1px solid #dedbd2' }}>
            <Stack
              direction={{ xs: 'column', md: 'row' }}
              justifyContent="space-between"
              alignItems={{ md: 'baseline' }}
              spacing={1}
              sx={{ mb: 1, fontVariantNumeric: 'tabular-nums' }}
            >
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                Estado:{' '}
                <span
                  style={{
                    color:
                      probeResult.sourceMode === 'live' ? '#141413' : '#b91c1c',
                  }}
                >
                  {probeResult.sourceMode === 'live'
                    ? `En línea (HTTP ${probeResult.httpStatus})`
                    : `Respaldo BFF (HTTP ${probeResult.httpStatus})`}
                </span>{' '}
                · Tiempo: {probeResult.latencyMs} ms · Ruta BFF:{' '}
                <code>{probeResult.bffEndpoint}</code>
              </Typography>

              <Link
                href={probeResult.upstreamUrl}
                target="_blank"
                rel="noopener noreferrer"
                underline="hover"
                sx={{
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: '#141413',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.4,
                }}
              >
                Abrir JSON externo directo
                <ArrowSquareOut size={13} weight="duotone" />
              </Link>
            </Stack>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mb: 2 }}
            >
              {probeResult.note}
            </Typography>

            <div className="row g-3">
              <div className="col-12 col-lg-6">
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: '#66645e',
                    display: 'block',
                    mb: 0.75,
                  }}
                >
                  Respuesta original externa (*ApiDto)
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    p: 2,
                    maxHeight: 340,
                    overflow: 'auto',
                    bgcolor: '#faf9f5',
                    color: '#141413',
                    fontSize: '0.74rem',
                    lineHeight: 1.45,
                    border: '1px solid #dedbd2',
                  }}
                >
                  {JSON.stringify(probeResult.rawExternalSample, null, 2)}
                </Box>
              </div>

              <div className="col-12 col-lg-6">
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.05em',
                    color: '#141413',
                    display: 'block',
                    mb: 0.75,
                  }}
                >
                  Salida procesada por el Mapper BFF (*ClientDto)
                </Typography>
                <Box
                  component="pre"
                  sx={{
                    m: 0,
                    p: 2,
                    maxHeight: 340,
                    overflow: 'auto',
                    bgcolor: '#faf9f5',
                    color: '#141413',
                    fontSize: '0.74rem',
                    lineHeight: 1.45,
                    border: '1px solid #141413',
                  }}
                >
                  {JSON.stringify(probeResult.mappedClientSample, null, 2)}
                </Box>
              </div>
            </div>
          </Box>
        ) : (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', pt: 1 }}
          >
            Presiona "Ejecutar consulta" para inspeccionar la petición real realizada por el servidor BFF y comparar el esquema crudo con el DTO transformado.
          </Typography>
        )}
      </Paper>

      {/* 2. AUDITORÍA LEGAL DEL SUELDO MÍNIMO */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 0.25 }}>
          2. Registro legal del Ingreso Mínimo Mensual (2016–2026)
        </Typography>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>
          {catalog?.dtHourlyFormulaExplanation ??
            'Montos establecidos por Ley de la República (trabajadores de 18 a 65 años) verificables en la Biblioteca del Congreso Nacional.'}
        </Typography>

        <TableContainer
          component={Paper}
          sx={{ border: '1px solid #dedbd2', borderTop: '2px solid #141413' }}
        >
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Año</TableCell>
                <TableCell align="right">Sueldo mínimo</TableCell>
                <TableCell>Ley publicada</TableCell>
                <TableCell>Entrada en vigencia</TableCell>
                <TableCell align="right">Jornada legal</TableCell>
                <TableCell align="right">Valor hora ordinaria (DT)</TableCell>
                <TableCell align="right">Texto legal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {(catalog?.minimumWageAuditTable ?? [])
                .slice()
                .reverse()
                .map((row) => (
                  <TableRow key={row.year} hover>
                    <TableCell sx={{ fontWeight: row.year === 2026 ? 700 : 400 }}>
                      {row.year}
                      {row.year === 2026 ? ' (vigente)' : ''}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 700 }}>
                      {clp.format(row.minimumWageClp)}
                    </TableCell>
                    <TableCell>{row.minimumWageLaw}</TableCell>
                    <TableCell>{row.minimumWageEffectiveDate}</TableCell>
                    <TableCell align="right" sx={{ color: 'text.secondary' }}>
                      {row.weeklyLegalHours} h/sem
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 600 }}>
                      {clp.format(row.hourlyMinimumWageClp)}
                    </TableCell>
                    <TableCell align="right">
                      <Link
                        href={row.minimumWageBcnUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        underline="hover"
                        sx={{
                          fontSize: '0.78rem',
                          color: '#141413',
                          fontWeight: 600,
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 0.4,
                        }}
                      >
                        BCN LeyChile
                        <ArrowSquareOut size={12} weight="duotone" />
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* 3. FUENTES INSTITUCIONALES EN COLUMNAS ABIERTAS */}
      <Typography variant="h6" sx={{ fontSize: '1.05rem', mb: 2 }}>
        3. Documentación de orígenes de datos
      </Typography>
      <div className="row g-4">
        {(catalog?.sources ?? []).map((src) => (
          <div key={src.id} className="col-12 col-lg-4">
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
                {src.accessType}
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, mt: 0.5, mb: 0.25 }}>
                {src.name}
              </Typography>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mb: 1 }}
              >
                {src.institution}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>
                {src.description}
              </Typography>
              <Link
                href={src.officialPortalUrl}
                target="_blank"
                rel="noopener noreferrer"
                underline="hover"
                sx={{
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: '#141413',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.4,
                }}
              >
                Visitar portal oficial
                <ArrowSquareOut size={13} weight="duotone" />
              </Link>
            </Box>
          </div>
        ))}
      </div>
    </Box>
  );
}
