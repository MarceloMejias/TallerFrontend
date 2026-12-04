import '@fontsource/roboto/300.css';
import '@fontsource/roboto/400.css';
import '@fontsource/roboto/500.css';
import '@fontsource/roboto/700.css';
import 'bootstrap/dist/css/bootstrap-grid.min.css';
import 'bootstrap/dist/css/bootstrap-utilities.min.css';

import {
  CssBaseline,
  GlobalStyles,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import 'dayjs/locale/es';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';

dayjs.locale('es');

const theme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#141413',
      dark: '#000000',
      light: '#3d3c38',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#66645e',
    },
    error: {
      main: '#b91c1c',
      dark: '#991b1b',
      light: '#dc2626',
    },
    background: {
      default: '#f6f5f0',
      paper: '#ffffff',
    },
    divider: '#dedbd2',
    text: {
      primary: '#141413',
      secondary: '#66645e',
    },
  },
  typography: {
    fontFamily: '"Roboto", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.025em',
    },
    h5: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
    },
    h6: {
      fontWeight: 700,
      letterSpacing: '-0.015em',
    },
  },
  shape: {
    borderRadius: 4,
  },
  components: {
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          boxShadow: 'none',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          boxShadow: 'none',
          borderRadius: 4,
          border: '1px solid #dedbd2',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
          fontWeight: 500,
          borderRadius: 4,
          boxShadow: 'none',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 3,
          fontWeight: 500,
          height: 22,
          fontSize: '0.72rem',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderColor: '#ebe8e0',
          fontVariantNumeric: 'tabular-nums',
        },
        head: {
          fontWeight: 600,
          color: '#66645e',
          fontSize: '0.74rem',
          textTransform: 'uppercase',
          letterSpacing: '0.04em',
          backgroundColor: '#faf9f6',
          borderBottom: '1px solid #dedbd2',
        },
      },
    },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="es">
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <GlobalStyles
          styles={{
            body: {
              backgroundColor: '#f6f5f0',
              color: '#141413',
              fontFeatureSettings: '"tnum" 1',
            },
            '.tabular': {
              fontVariantNumeric: 'tabular-nums',
            },
          }}
        />
        <App />
      </ThemeProvider>
    </LocalizationProvider>
  </StrictMode>,
);
