import { ArrowsClockwise, CalendarBlank } from '@phosphor-icons/react';
import {
  Box,
  CircularProgress,
  Divider,
  IconButton,
  MenuItem,
  Paper,
  Popover,
  Select,
  Slider,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import dayjs, { type Dayjs } from 'dayjs';
import { useState } from 'react';
import type {
  CartShockMetrics,
  IndicatorDateQuoteDto,
} from '../types/costOfLiving.types';

export interface FloatingControlDockProps {
  baseYear: number;
  availableYears: number[];
  selectedRegion: string;
  availableRegions: string[];
  channelMode: 'supermarket' | 'fair';
  isRefreshing: boolean;
  exactDate: Dayjs | null;
  historicalUfQuote: IndicatorDateQuoteDto | null;
  metrics: CartShockMetrics;
  sidebarOffsetPx: number;
  onChangeBaseYear: (year: number) => void;
  onChangeExactDate: (date: Dayjs | null) => void;
  onChangeRegion: (region: string) => void;
  onChangeChannel: (mode: 'supermarket' | 'fair') => void;
  onRefresh: () => void;
}

const clp = new Intl.NumberFormat('es-CL', {
  style: 'currency',
  currency: 'CLP',
  maximumFractionDigits: 0,
});

function shortenRegionName(region: string): string {
  return region
    .replace(/^Región Metropolitana de Santiago$/i, 'RM Santiago')
    .replace(/^Región del Libertador General Bernardo O'Higgins$/i, "O'Higgins")
    .replace(/^Región de La Araucanía$/i, 'Araucanía')
    .replace(/^Región del /i, '')
    .replace(/^Región de los /i, 'Los ')
    .replace(/^Región de /i, '');
}

export function FloatingControlDock({
  baseYear,
  availableYears,
  selectedRegion,
  availableRegions,
  channelMode,
  isRefreshing,
  exactDate,
  historicalUfQuote,
  metrics,
  sidebarOffsetPx,
  onChangeBaseYear,
  onChangeExactDate,
  onChangeRegion,
  onChangeChannel,
  onRefresh,
}: FloatingControlDockProps) {
  const [dateAnchor, setDateAnchor] = useState<HTMLElement | null>(null);

  const minYear = availableYears[0] ?? 2016;
  const maxSelectableYear =
    availableYears.length >= 2
      ? availableYears[availableYears.length - 2]
      : 2025;

  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          bottom: { xs: 8, md: 12 },
          left: { xs: 8, md: sidebarOffsetPx + 16 },
          right: { xs: 8, md: 16 },
          zIndex: (theme) => theme.zIndex.appBar,
          display: 'flex',
          justifyContent: 'center',
          pointerEvents: 'none',
          transition: 'left 180ms ease',
        }}
      >
        <Paper
          elevation={0}
          sx={{
            pointerEvents: 'auto',
            width: '100%',
            maxWidth: 1140,
            px: { xs: 1.5, md: 2 },
            py: 0.75,
            borderRadius: '4px',
            bgcolor: '#141413',
            color: '#f6f5f0',
            border: '1px solid #2e2d2a',
            boxShadow: 'none',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            justifyContent="space-between"
            spacing={{ xs: 1, md: 2 }}
            flexWrap={{ xs: 'wrap', lg: 'nowrap' }}
            useFlexGap
          >
            {/* 1. Regla Cronológica */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.25}
              sx={{ minWidth: { xs: 210, sm: 265 }, flexGrow: { xs: 1, lg: 0 } }}
            >
              <Typography
                sx={{
                  fontSize: '0.76rem',
                  fontWeight: 700,
                  fontVariantNumeric: 'tabular-nums',
                  whiteSpace: 'nowrap',
                  color: '#f6f5f0',
                }}
              >
                {baseYear} → 2026
              </Typography>

              <Slider
                size="small"
                value={baseYear}
                min={minYear}
                max={maxSelectableYear}
                step={1}
                valueLabelDisplay="auto"
                onChange={(_, val) =>
                  onChangeBaseYear(Array.isArray(val) ? val[0] : val)
                }
                sx={{
                  color: '#f6f5f0',
                  py: 0.5,
                  '& .MuiSlider-rail': { bgcolor: '#4a4843', opacity: 1 },
                  '& .MuiSlider-thumb': {
                    width: 11,
                    height: 11,
                    borderRadius: '2px',
                    bgcolor: '#f6f5f0',
                    '&:hover, &.Mui-focusVisible': { boxShadow: 'none' },
                  },
                }}
              />

              <Tooltip
                title={
                  historicalUfQuote
                    ? `UF ${historicalUfQuote.resolvedDateLabel}: ${historicalUfQuote.formattedValue}`
                    : 'Consultar UF en fecha exacta'
                }
              >
                <IconButton
                  size="small"
                  onClick={(e) => setDateAnchor(e.currentTarget)}
                  sx={{
                    color: '#c7c4bc',
                    p: 0.45,
                    borderRadius: '3px',
                    '&:hover': { bgcolor: '#292826', color: '#ffffff' },
                  }}
                >
                  <CalendarBlank size={14} weight="duotone" />
                </IconButton>
              </Tooltip>
            </Stack>

            <Divider
              orientation="vertical"
              flexItem
              sx={{
                display: { xs: 'none', lg: 'block' },
                borderColor: '#2e2d2a',
              }}
            />

            {/* 2. Selector Canal Sobrio */}
            <ToggleButtonGroup
              exclusive
              size="small"
              value={channelMode}
              onChange={(_, next) => {
                if (next) onChangeChannel(next);
              }}
              sx={{
                height: 26,
                border: '1px solid #3a3935',
                borderRadius: '3px',
                '& .MuiToggleButton-root': {
                  color: '#a8a49c',
                  border: 'none',
                  borderRadius: '2px !important',
                  px: 1.25,
                  py: 0,
                  textTransform: 'none',
                  fontSize: '0.73rem',
                  fontWeight: 500,
                  '&.Mui-selected': {
                    bgcolor: '#f6f5f0',
                    color: '#141413',
                    fontWeight: 700,
                    '&:hover': { bgcolor: '#e5e3dc' },
                  },
                },
              }}
            >
              <ToggleButton value="supermarket">Supermercado</ToggleButton>
              <ToggleButton value="fair">Feria libre</ToggleButton>
            </ToggleButtonGroup>

            {/* 3. Región */}
            <Select
              size="small"
              variant="standard"
              disableUnderline
              value={
                availableRegions.includes(selectedRegion)
                  ? selectedRegion
                  : (availableRegions[0] ?? selectedRegion)
              }
              onChange={(e) => onChangeRegion(e.target.value)}
              renderValue={(val) => shortenRegionName(val)}
              sx={{
                fontSize: '0.75rem',
                fontWeight: 500,
                color: '#d6d3cb',
                minWidth: 115,
                '& .MuiSelect-select': { py: 0.25, pr: '22px !important' },
                '& .MuiSvgIcon-root': { color: '#85827a', fontSize: 17 },
              }}
            >
              {availableRegions.map((reg) => (
                <MenuItem key={reg} value={reg} sx={{ fontSize: '0.8rem' }}>
                  {reg}
                </MenuItem>
              ))}
            </Select>

            <Divider
              orientation="vertical"
              flexItem
              sx={{
                display: { xs: 'none', md: 'block' },
                borderColor: '#2e2d2a',
              }}
            />

            {/* 4. Resumen Tabular Seco + Refresco */}
            <Stack
              direction="row"
              alignItems="center"
              spacing={1.25}
              sx={{ ml: 'auto', fontVariantNumeric: 'tabular-nums' }}
            >
              <Typography
                component="span"
                sx={{
                  fontSize: '0.75rem',
                  color: '#8f8c84',
                  textDecoration: 'line-through',
                }}
              >
                {clp.format(metrics.totalThenClp)}
              </Typography>

              <Typography
                component="span"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.88rem',
                  color: '#ffffff',
                }}
              >
                {clp.format(metrics.totalNowClp)}
              </Typography>

              <Typography
                component="span"
                sx={{
                  fontWeight: 700,
                  fontSize: '0.76rem',
                  color: '#f87171',
                }}
              >
                +{metrics.cartInflationPercent.toLocaleString('es-CL')}%
              </Typography>

              <Tooltip title="Actualizar desde BFF">
                <span>
                  <IconButton
                    size="small"
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    sx={{
                      color: '#c7c4bc',
                      p: 0.4,
                      borderRadius: '3px',
                      '&:hover': { bgcolor: '#292826', color: '#ffffff' },
                    }}
                  >
                    {isRefreshing ? (
                      <CircularProgress size={13} color="inherit" />
                    ) : (
                      <ArrowsClockwise size={15} weight="duotone" />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>
        </Paper>
      </Box>

      <Popover
        open={Boolean(dateAnchor)}
        anchorEl={dateAnchor}
        onClose={() => setDateAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        PaperProps={{
          sx: {
            p: 2,
            mb: 1,
            width: 270,
            border: '1px solid #dedbd2',
            borderRadius: '4px',
          },
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
          Fecha exacta UF (BCCh)
        </Typography>
        <DatePicker
          label="Seleccionar día"
          value={exactDate}
          minDate={dayjs('2016-01-01')}
          maxDate={dayjs('2025-12-31')}
          format="DD/MM/YYYY"
          onChange={(d) => onChangeExactDate(d)}
          slotProps={{
            textField: { size: 'small', fullWidth: true },
          }}
        />
        {historicalUfQuote && (
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ display: 'block', mt: 1, fontVariantNumeric: 'tabular-nums' }}
          >
            UF al {historicalUfQuote.resolvedDateLabel}:{' '}
            <strong>{historicalUfQuote.formattedValue}</strong>
          </Typography>
        )}
      </Popover>
    </>
  );
}
