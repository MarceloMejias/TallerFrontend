import axios from 'axios';
import type {
  CostOfLivingOverviewDto,
  IndicatorDateQuoteDto,
  IndicatorHistoryDto,
  SourceProbeParams,
  SourceProbeResultDto,
  SourcesCatalogDto,
} from '../types/costOfLiving.types';

const BFF_BASE_URL =
  import.meta.env.VITE_BFF_API_URL || 'http://localhost:3000/api';

const http = axios.create({
  baseURL: BFF_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: 'application/json',
  },
});

export const bffClient = {
  async fetchOverview(
    region?: string,
    refresh = false,
  ): Promise<CostOfLivingOverviewDto> {
    const response = await http.get<CostOfLivingOverviewDto>(
      '/cost-of-living/overview',
      {
        params: {
          region: region || undefined,
          refresh: refresh ? 'true' : undefined,
        },
      },
    );
    return response.data;
  },

  async fetchIndicatorHistory(code: string): Promise<IndicatorHistoryDto> {
    const response = await http.get<IndicatorHistoryDto>(
      `/cost-of-living/indicators/${encodeURIComponent(code)}`,
    );
    return response.data;
  },

  async fetchIndicatorByDate(
    code: string,
    isoDate: string,
  ): Promise<IndicatorDateQuoteDto> {
    const response = await http.get<IndicatorDateQuoteDto>(
      `/cost-of-living/indicators/${encodeURIComponent(code)}/by-date`,
      {
        params: { date: isoDate },
      },
    );
    return response.data;
  },

  async fetchSourcesCatalog(): Promise<SourcesCatalogDto> {
    const response = await http.get<SourcesCatalogDto>(
      '/cost-of-living/sources',
    );
    return response.data;
  },

  async probeExternalSource(
    params: SourceProbeParams,
  ): Promise<SourceProbeResultDto> {
    const response = await http.get<SourceProbeResultDto>(
      '/cost-of-living/sources/probe',
      { params },
    );
    return response.data;
  },
};
