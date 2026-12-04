import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { bffClient } from '../services/bffClient';
import type {
  CartPresetId,
  CostOfLivingOverviewDto,
  FoodPriceItemDto,
  IndicatorDateQuoteDto,
  IndicatorHistoryDto,
  SourceProbeParams,
  SourceProbeResultDto,
  SourcesCatalogDto,
} from '../types/costOfLiving.types';

export interface SnackbarFeedback {
  open: boolean;
  message: string;
  severity: 'success' | 'info' | 'warning' | 'error';
}

interface CostOfLivingContextValue {
  overview: CostOfLivingOverviewDto | null;
  selectedRegion: string;
  baseYear: number;
  channelMode: 'supermarket' | 'fair';
  confiscationMode: boolean;
  cart: Record<string, number>;
  loading: boolean;
  isRefreshing: boolean;
  error: string | null;
  selectedHistory: IndicatorHistoryDto | null;
  historyDialogOpen: boolean;
  historyLoading: boolean;
  sourcesCatalog: SourcesCatalogDto | null;
  probeResult: SourceProbeResultDto | null;
  probeLoading: boolean;
  snackbar: SnackbarFeedback;
  setBaseYear: (year: number) => void;
  setChannelMode: (mode: 'supermarket' | 'fair') => void;
  setConfiscationMode: (enabled: boolean) => void;
  incrementItem: (id: string) => void;
  decrementItem: (id: string) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  applyPreset: (preset: CartPresetId) => void;
  refreshData: () => Promise<void>;
  changeRegion: (region: string) => Promise<void>;
  openIndicatorHistory: (code: string) => Promise<void>;
  lookupIndicatorByDate: (
    code: string,
    isoDate: string,
  ) => Promise<IndicatorDateQuoteDto | null>;
  ensureSourcesCatalog: () => Promise<void>;
  runSourceProbe: (params: SourceProbeParams) => Promise<void>;
  closeIndicatorHistory: () => void;
  closeSnackbar: () => void;
}

const CostOfLivingContext = createContext<CostOfLivingContextValue | undefined>(
  undefined,
);

const DEFAULT_REGION = 'Región de Valparaíso';

function buildPresetCart(
  items: FoodPriceItemDto[],
  preset: CartPresetId,
): Record<string, number> {
  const next: Record<string, number> = {};
  const matchBy = (keywords: string[], qty: number) => {
    const found = items.find((it) =>
      keywords.some((kw) => it.product.toLowerCase().includes(kw)),
    );
    if (found) {
      next[found.id] = qty;
    }
  };

  if (preset === 'once') {
    matchBy(['marraqueta', 'pan', 'hallulla'], 2);
    matchBy(['palta'], 1);
    matchBy(['huevo'], 1);
    matchBy(['queso'], 1);
    matchBy(['leche'], 2);
    matchBy(['tomate'], 1);
  } else if (preset === 'asado') {
    matchBy(['posta', 'lomo', 'vacuno', 'cerdo'], 2);
    matchBy(['pollo', 'pechuga', 'trutro'], 2);
    matchBy(['papa'], 3);
    matchBy(['tomate'], 2);
    matchBy(['cebolla'], 2);
    matchBy(['palta'], 1);
    matchBy(['marraqueta', 'pan', 'hallulla'], 2);
  } else if (preset === 'universitario') {
    matchBy(['spaghetti', 'fideo', 'tallar'], 4);
    matchBy(['arroz'], 2);
    matchBy(['huevo'], 2);
    matchBy(['aceite'], 1);
    matchBy(['marraqueta', 'pan', 'hallulla'], 2);
    matchBy(['plátano', 'platano'], 2);
  } else {
    // Despensa familiar completa con shock máximo
    for (const item of items.slice(0, 8)) {
      next[item.id] = item.defaultCartQty;
    }
  }

  // Fallback si los nombres en vivo de ODEPA difieren de las palabras clave
  if (Object.keys(next).length === 0) {
    for (const item of items.slice(0, 6)) {
      next[item.id] = item.defaultCartQty;
    }
  }

  return next;
}

export function CostOfLivingProvider({ children }: { children: ReactNode }) {
  const [overview, setOverview] = useState<CostOfLivingOverviewDto | null>(null);
  const [selectedRegion, setSelectedRegion] = useState<string>(DEFAULT_REGION);
  const [baseYear, setBaseYear] = useState<number>(2016);
  const [channelMode, setChannelMode] = useState<'supermarket' | 'fair'>(
    'supermarket',
  );
  const [confiscationMode, setConfiscationMode] = useState<boolean>(true);
  const [cart, setCart] = useState<Record<string, number>>({});

  const [loading, setLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedHistory, setSelectedHistory] =
    useState<IndicatorHistoryDto | null>(null);
  const [historyDialogOpen, setHistoryDialogOpen] = useState<boolean>(false);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);

  const [sourcesCatalog, setSourcesCatalog] =
    useState<SourcesCatalogDto | null>(null);
  const [probeResult, setProbeResult] = useState<SourceProbeResultDto | null>(
    null,
  );
  const [probeLoading, setProbeLoading] = useState<boolean>(false);

  const [snackbar, setSnackbar] = useState<SnackbarFeedback>({
    open: false,
    message: '',
    severity: 'info',
  });

  const loadOverview = useCallback(
    async (region: string, forceRefresh: boolean, initial = false) => {
      if (initial) {
        setLoading(true);
      } else {
        setIsRefreshing(true);
      }
      setError(null);

      try {
        const data = await bffClient.fetchOverview(region, forceRefresh);
        setOverview(data);
        setSelectedRegion(data.selectedRegion);

        // Mantener canasto vacío por defecto; al cambiar de región conservar solo ítems equivalentes ya elegidos
        setCart((prev) => {
          const validEntries = Object.entries(prev).filter(
            ([id, q]) => q > 0 && data.foodPrices.some((f) => f.id === id),
          );
          return Object.fromEntries(validEntries);
        });

        if (!initial) {
          setSnackbar({
            open: true,
            message: data.status.isDegraded
              ? `Precios actualizados (${data.selectedRegion}) en modo resiliente BFF.`
              : `Precios sincronizados en vivo desde el BFF (${data.selectedRegion}).`,
            severity: data.status.isDegraded ? 'warning' : 'success',
          });
        }
      } catch (err) {
        const detail =
          err instanceof Error
            ? err.message
            : 'No fue posible conectar con el BFF.';
        setError(
          `Sin conexión con la capa BFF (http://localhost:3000/api): ${detail}`,
        );
        setSnackbar({
          open: true,
          message: 'No se pudo contactar al BFF. Verifica que NestJS esté corriendo.',
          severity: 'error',
        });
      } finally {
        setLoading(false);
        setIsRefreshing(false);
      }
    },
    [],
  );

  useEffect(() => {
    void loadOverview(DEFAULT_REGION, false, true);
  }, [loadOverview]);

  const incrementItem = useCallback((id: string) => {
    setCart((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + 1 }));
  }, []);

  const decrementItem = useCallback((id: string) => {
    setCart((prev) => {
      const current = prev[id] ?? 0;
      if (current <= 1) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: current - 1 };
    });
  }, []);

  const removeItem = useCallback((id: string) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[id];
      return copy;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart({});
  }, []);

  const applyPreset = useCallback(
    (preset: CartPresetId) => {
      if (!overview) return;
      setCart(buildPresetCart(overview.foodPrices, preset));
      const names: Record<CartPresetId, string> = {
        once: 'Canasta "Once Chilena" cargada al carro',
        asado: 'Canasta "Asado Dieciochero" cargada al carro',
        universitario: 'Canasta "Supervivencia Fin de Mes" cargada al carro',
        despensa: 'Canasta "Despensa Familiar" cargada al carro',
      };
      setSnackbar({
        open: true,
        message: names[preset],
        severity: 'info',
      });
    },
    [overview],
  );

  const refreshData = useCallback(async () => {
    await loadOverview(selectedRegion, true, false);
  }, [loadOverview, selectedRegion]);

  const changeRegion = useCallback(
    async (region: string) => {
      setSelectedRegion(region);
      await loadOverview(region, false, false);
    },
    [loadOverview],
  );

  const openIndicatorHistory = useCallback(async (code: string) => {
    setHistoryDialogOpen(true);
    setHistoryLoading(true);
    setSelectedHistory(null);

    try {
      const history = await bffClient.fetchIndicatorHistory(code);
      setSelectedHistory(history);
    } catch {
      setHistoryDialogOpen(false);
      setSnackbar({
        open: true,
        message: `No fue posible obtener la serie histórica de "${code.toUpperCase()}".`,
        severity: 'error',
      });
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const lookupIndicatorByDate = useCallback(
    async (
      code: string,
      isoDate: string,
    ): Promise<IndicatorDateQuoteDto | null> => {
      try {
        return await bffClient.fetchIndicatorByDate(code, isoDate);
      } catch {
        return null;
      }
    },
    [],
  );

  const ensureSourcesCatalog = useCallback(async () => {
    if (sourcesCatalog) return;
    try {
      const cat = await bffClient.fetchSourcesCatalog();
      setSourcesCatalog(cat);
    } catch {
      setSnackbar({
        open: true,
        message: 'No fue posible cargar el catálogo de fuentes desde el BFF.',
        severity: 'error',
      });
    }
  }, [sourcesCatalog]);

  const runSourceProbe = useCallback(async (params: SourceProbeParams) => {
    setProbeLoading(true);
    try {
      const res = await bffClient.probeExternalSource(params);
      setProbeResult(res);
      setSnackbar({
        open: true,
        message:
          res.sourceMode === 'live'
            ? `Prueba en vivo completada (${res.latencyMs} ms · HTTP ${res.httpStatus})`
            : `Proveedor en contingencia: respondió el fallback del BFF (${res.latencyMs} ms)`,
        severity: res.sourceMode === 'live' ? 'success' : 'warning',
      });
    } catch {
      setSnackbar({
        open: true,
        message: 'Fallo al ejecutar la prueba contra el BFF.',
        severity: 'error',
      });
    } finally {
      setProbeLoading(false);
    }
  }, []);

  const closeIndicatorHistory = useCallback(() => {
    setHistoryDialogOpen(false);
  }, []);

  const closeSnackbar = useCallback(() => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  }, []);

  const value = useMemo<CostOfLivingContextValue>(
    () => ({
      overview,
      selectedRegion,
      baseYear,
      channelMode,
      confiscationMode,
      cart,
      loading,
      isRefreshing,
      error,
      selectedHistory,
      historyDialogOpen,
      historyLoading,
      sourcesCatalog,
      probeResult,
      probeLoading,
      snackbar,
      setBaseYear,
      setChannelMode,
      setConfiscationMode,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      applyPreset,
      refreshData,
      changeRegion,
      openIndicatorHistory,
      lookupIndicatorByDate,
      ensureSourcesCatalog,
      runSourceProbe,
      closeIndicatorHistory,
      closeSnackbar,
    }),
    [
      overview,
      selectedRegion,
      baseYear,
      channelMode,
      confiscationMode,
      cart,
      loading,
      isRefreshing,
      error,
      selectedHistory,
      historyDialogOpen,
      historyLoading,
      sourcesCatalog,
      probeResult,
      probeLoading,
      snackbar,
      incrementItem,
      decrementItem,
      removeItem,
      clearCart,
      applyPreset,
      refreshData,
      changeRegion,
      openIndicatorHistory,
      lookupIndicatorByDate,
      ensureSourcesCatalog,
      runSourceProbe,
      closeIndicatorHistory,
      closeSnackbar,
    ],
  );

  return (
    <CostOfLivingContext.Provider value={value}>
      {children}
    </CostOfLivingContext.Provider>
  );
}

export function useCostOfLiving(): CostOfLivingContextValue {
  const ctx = useContext(CostOfLivingContext);
  if (!ctx) {
    throw new Error(
      'useCostOfLiving debe utilizarse dentro de <CostOfLivingProvider>.',
    );
  }
  return ctx;
}
