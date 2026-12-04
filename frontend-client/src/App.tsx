import { Box } from '@mui/material';
import { useMemo, useState } from 'react';
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {
  NavigationSidebar,
  SIDEBAR_COLLAPSED_WIDTH,
  SIDEBAR_EXPANDED_WIDTH,
} from './components/NavigationSidebar';
import { CartExperimentContainer } from './containers/CartExperimentContainer';
import {
  CostOfLivingProvider,
  useCostOfLiving,
} from './context/CostOfLivingContext';

function WorkspaceLayout() {
  const location = useLocation();
  const navigate = useNavigate();
  const {
    overview,
    cart,
    error,
    applyPreset,
    openIndicatorHistory,
  } = useCostOfLiving();

  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  const cartCount = useMemo(
    () => Object.values(cart).reduce((acc, q) => acc + q, 0),
    [cart],
  );

  const sidebarWidth = sidebarCollapsed
    ? SIDEBAR_COLLAPSED_WIDTH
    : SIDEBAR_EXPANDED_WIDTH;

  return (
    <Box
      sx={{
        display: 'flex',
        minHeight: '100vh',
        bgcolor: '#f6f5f0',
      }}
    >
      <NavigationSidebar
        currentPath={location.pathname}
        collapsed={sidebarCollapsed}
        mobileOpen={mobileOpen}
        cartCount={cartCount}
        hasError={Boolean(error)}
        isDegraded={Boolean(overview?.status.isDegraded)}
        fetchedAt={overview?.status.fetchedAt}
        quickIndicators={overview?.indicators ?? []}
        onNavigate={(path) => navigate(path)}
        onApplyPreset={applyPreset}
        onInspectIndicator={(code) => void openIndicatorHistory(code)}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        onToggleMobile={() => setMobileOpen((prev) => !prev)}
      />

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          minWidth: 0,
          pt: { xs: 6, md: 0 },
          pb: 8,
        }}
      >
        <Routes>
          <Route
            path="/"
            element={
              <CartExperimentContainer
                viewMode="cart"
                sidebarOffsetPx={sidebarWidth}
              />
            }
          />
          <Route
            path="/dashboard"
            element={
              <CartExperimentContainer
                viewMode="dashboard"
                sidebarOffsetPx={sidebarWidth}
              />
            }
          />
          <Route
            path="/implementacion"
            element={
              <CartExperimentContainer
                viewMode="ranking"
                sidebarOffsetPx={sidebarWidth}
              />
            }
          />
          <Route
            path="/billete"
            element={
              <CartExperimentContainer
                viewMode="banknote"
                sidebarOffsetPx={sidebarWidth}
              />
            }
          />
          <Route
            path="/fuentes"
            element={
              <CartExperimentContainer
                viewMode="sources"
                sidebarOffsetPx={sidebarWidth}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </Box>
  );
}

export function App() {
  return (
    <CostOfLivingProvider>
      <BrowserRouter>
        <WorkspaceLayout />
      </BrowserRouter>
    </CostOfLivingProvider>
  );
}

export default App;
