import {
  CaretLeft,
  CaretRight,
  ChartBar,
  CurrencyDollar,
  Flask,
  List as ListIcon,
  ShoppingBag,
  Table,
} from '@phosphor-icons/react';
import {
  Badge,
  Box,
  Divider,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';
import type {
  CartPresetId,
  IndicatorDto,
} from '../types/costOfLiving.types';

export const SIDEBAR_EXPANDED_WIDTH = 236;
export const SIDEBAR_COLLAPSED_WIDTH = 64;

export interface NavigationSidebarProps {
  currentPath: string;
  collapsed: boolean;
  mobileOpen: boolean;
  cartCount: number;
  hasError: boolean;
  isDegraded: boolean;
  fetchedAt?: string;
  quickIndicators: IndicatorDto[];
  onNavigate: (path: string) => void;
  onApplyPreset: (preset: CartPresetId) => void;
  onInspectIndicator: (code: string) => void;
  onToggleCollapse: () => void;
  onToggleMobile: () => void;
}

const PRESET_LINKS: { id: CartPresetId; label: string }[] = [
  { id: 'once', label: 'Once chilena' },
  { id: 'asado', label: 'Asado familiar' },
  { id: 'universitario', label: 'Fin de mes' },
  { id: 'despensa', label: 'Despensa base' },
];

export function NavigationSidebar({
  currentPath,
  collapsed,
  mobileOpen,
  cartCount,
  hasError,
  isDegraded,
  fetchedAt,
  quickIndicators,
  onNavigate,
  onApplyPreset,
  onInspectIndicator,
  onToggleCollapse,
  onToggleMobile,
}: NavigationSidebarProps) {
  const drawerWidth = collapsed
    ? SIDEBAR_COLLAPSED_WIDTH
    : SIDEBAR_EXPANDED_WIDTH;

  const navItems = [
    {
      path: '/',
      label: 'Carro de compras',
      icon: (
        <Badge
          badgeContent={cartCount}
          color="primary"
          max={99}
          sx={{
            '& .MuiBadge-badge': {
              fontSize: '0.65rem',
              height: 16,
              minWidth: 16,
              borderRadius: '2px',
            },
          }}
        >
          <ShoppingBag size={18} weight="duotone" />
        </Badge>
      ),
    },
    {
      path: '/dashboard',
      label: 'Panorama e IPC',
      icon: <ChartBar size={18} weight="duotone" />,
    },
    {
      path: '/implementacion',
      label: 'Índice de precios',
      icon: <Table size={18} weight="duotone" />,
    },
    {
      path: '/billete',
      label: 'Poder de un billete',
      icon: <CurrencyDollar size={18} weight="duotone" />,
    },
    {
      path: '/fuentes',
      label: 'Fuentes y API Lab',
      icon: <Flask size={18} weight="duotone" />,
    },
  ];

  const statusText = hasError
    ? { dot: '#b91c1c', text: 'Sin conexión BFF' }
    : isDegraded
      ? { dot: '#a16207', text: 'Respaldo local BFF' }
      : { dot: '#15803d', text: 'Datos en línea' };

  const renderContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          bgcolor: '#efede6',
          color: '#141413',
          px: isCompact ? 1 : 2,
          py: 2.25,
          overflowX: 'hidden',
        }}
      >
        {/* Cabecera tipográfica sobria */}
        <Stack
          direction="row"
          alignItems="flex-start"
          justifyContent={isCompact ? 'center' : 'space-between'}
          sx={{ mb: 2 }}
        >
          {!isCompact ? (
            <Box>
              <Typography
                sx={{
                  fontWeight: 700,
                  fontSize: '0.98rem',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.15,
                }}
              >
                La Boleta del Tiempo
              </Typography>
              <Typography
                variant="caption"
                sx={{ color: '#66645e', display: 'block', mt: 0.25 }}
              >
                2016–2026
              </Typography>
            </Box>
          ) : (
            <Typography
              sx={{
                fontWeight: 800,
                fontSize: '0.82rem',
                letterSpacing: '-0.03em',
                borderBottom: '2px solid #141413',
                pb: 0.25,
              }}
            >
              BT
            </Typography>
          )}

          {!isMobileDrawer && !isCompact && (
            <IconButton
              size="small"
              onClick={onToggleCollapse}
              sx={{ color: '#66645e', p: 0.4, mt: -0.25 }}
            >
              <CaretLeft size={18} weight="duotone" />
            </IconButton>
          )}
        </Stack>

        {!isMobileDrawer && isCompact && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1.5 }}>
            <IconButton
              size="small"
              onClick={onToggleCollapse}
              sx={{ color: '#66645e', p: 0.4 }}
            >
              <CaretRight size={18} weight="duotone" />
            </IconButton>
          </Box>
        )}

        <Divider sx={{ borderColor: '#dedbd2', mb: 1.5 }} />

        {/* Navegación editorial limpia */}
        <List disablePadding sx={{ display: 'flex', flexDirection: 'column', gap: 0.25 }}>
          {navItems.map((item) => {
            const active =
              item.path === '/'
                ? currentPath === '/'
                : currentPath.startsWith(item.path);

            const btn = (
              <ListItemButton
                key={item.path}
                selected={active}
                onClick={() => {
                  onNavigate(item.path);
                  if (isMobileDrawer) onToggleMobile();
                }}
                sx={{
                  borderRadius: '3px',
                  py: 0.85,
                  px: isCompact ? 1 : 1.25,
                  justifyContent: isCompact ? 'center' : 'flex-start',
                  color: active ? '#141413' : '#57554f',
                  borderLeft: active
                    ? '2px solid #141413'
                    : '2px solid transparent',
                  '&.Mui-selected': {
                    bgcolor: '#e4e1d8',
                    '&:hover': { bgcolor: '#dcd8cd' },
                  },
                  '&:hover': { bgcolor: 'rgba(20, 20, 19, 0.04)' },
                }}
              >
                <ListItemIcon
                  sx={{
                    color: 'inherit',
                    minWidth: isCompact ? 0 : 30,
                    justifyContent: 'center',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {!isCompact && (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontWeight: active ? 700 : 400,
                      fontSize: '0.84rem',
                    }}
                  />
                )}
              </ListItemButton>
            );

            return isCompact ? (
              <Tooltip key={item.path} title={item.label} placement="right">
                {btn}
              </Tooltip>
            ) : (
              btn
            );
          })}
        </List>

        {/* Presets como índice tipográfico sin botones recargados */}
        {!isCompact && (
          <Box sx={{ mt: 3 }}>
            <Typography
              variant="caption"
              sx={{
                color: '#66645e',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontSize: '0.66rem',
                fontWeight: 600,
                display: 'block',
                mb: 0.75,
                px: 0.5,
              }}
            >
              Canastas tipo
            </Typography>
            <Stack spacing={0.25}>
              {PRESET_LINKS.map((p) => (
                <Box
                  key={p.id}
                  component="button"
                  type="button"
                  onClick={() => onApplyPreset(p.id)}
                  sx={{
                    appearance: 'none',
                    border: 'none',
                    background: 'transparent',
                    textAlign: 'left',
                    px: 0.75,
                    py: 0.45,
                    borderRadius: '3px',
                    fontSize: '0.8rem',
                    color: '#3d3c38',
                    cursor: 'pointer',
                    '&:hover': {
                      bgcolor: 'rgba(20, 20, 19, 0.05)',
                      color: '#141413',
                    },
                  }}
                >
                  → {p.label}
                </Box>
              ))}
            </Stack>
          </Box>
        )}

        <Box sx={{ flexGrow: 1 }} />

        {/* Referencias BCCh como tabla mínima de prensa */}
        {!isCompact && quickIndicators.length > 0 && (
          <Box sx={{ mb: 2, pt: 1.5, borderTop: '1px solid #dedbd2' }}>
            <Typography
              variant="caption"
              sx={{
                color: '#66645e',
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                fontSize: '0.65rem',
                fontWeight: 600,
                display: 'block',
                mb: 0.75,
              }}
            >
              Indicadores base
            </Typography>
            <Stack spacing={0.4}>
              {quickIndicators.map((ind) => (
                <Box
                  key={ind.code}
                  onClick={() => onInspectIndicator(ind.code)}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    cursor: 'pointer',
                    py: 0.2,
                    fontVariantNumeric: 'tabular-nums',
                    '&:hover': { textDecoration: 'underline' },
                  }}
                >
                  <Typography variant="caption" sx={{ color: '#57554f' }}>
                    {ind.shortLabel}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ fontWeight: 600, color: '#141413' }}
                  >
                    {ind.formattedValue}
                  </Typography>
                </Box>
              ))}
            </Stack>
          </Box>
        )}

        <Divider sx={{ borderColor: '#dedbd2', mb: 1.25 }} />

        {/* Estado discreto con punto de color mínimo */}
        {isCompact ? (
          <Box sx={{ display: 'flex', justifyContent: 'center' }}>
            <Tooltip title={statusText.text} placement="right">
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: statusText.dot,
                }}
              />
            </Tooltip>
          </Box>
        ) : (
          <Box>
            <Stack direction="row" spacing={0.85} alignItems="center">
              <Box
                sx={{
                  width: 7,
                  height: 7,
                  borderRadius: '50%',
                  bgcolor: statusText.dot,
                  flexShrink: 0,
                }}
              />
              <Typography
                variant="caption"
                sx={{ fontWeight: 500, color: '#3d3c38', fontSize: '0.74rem' }}
              >
                {statusText.text}
              </Typography>
            </Stack>
            {fetchedAt && (
              <Typography
                variant="caption"
                sx={{
                  color: '#85827a',
                  display: 'block',
                  pl: 1.85,
                  fontSize: '0.68rem',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {dayjs(fetchedAt).format('HH:mm')} hrs
              </Typography>
            )}
          </Box>
        )}
      </Box>
    );
  };

  return (
    <>
      <Box
        sx={{
          display: { xs: 'block', md: 'none' },
          position: 'fixed',
          top: 10,
          left: 10,
          zIndex: (theme) => theme.zIndex.drawer + 1,
        }}
      >
        <IconButton
          size="small"
          onClick={onToggleMobile}
          aria-label="Abrir navegación"
          sx={{
            bgcolor: '#ffffff',
            color: '#141413',
            border: '1px solid #dedbd2',
            borderRadius: '4px',
            '&:hover': { bgcolor: '#efede6' },
          }}
        >
          <ListIcon size={18} weight="duotone" />
        </IconButton>
      </Box>

      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onToggleMobile}
        ModalProps={{ keepMounted: true }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            width: SIDEBAR_EXPANDED_WIDTH,
            boxSizing: 'border-box',
            borderRight: '1px solid #dedbd2',
          },
        }}
      >
        {renderContent(true)}
      </Drawer>

      <Drawer
        variant="permanent"
        open
        sx={{
          display: { xs: 'none', md: 'block' },
          width: drawerWidth,
          flexShrink: 0,
          transition: 'width 180ms ease',
          '& .MuiDrawer-paper': {
            width: drawerWidth,
            boxSizing: 'border-box',
            borderRight: '1px solid #dedbd2',
            transition: 'width 180ms ease',
          },
        }}
      >
        {renderContent(false)}
      </Drawer>
    </>
  );
}
