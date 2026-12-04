import { Controller, Get, Param, Query } from '@nestjs/common';
import { CostOfLivingService } from './cost-of-living.service';
import {
  CostOfLivingOverviewClientDto,
  FoodPriceItemClientDto,
  IndicatorDateQuoteClientDto,
  IndicatorHistoryClientDto,
  SourceProbeResultClientDto,
  SourceProbeTarget,
  SourcesCatalogClientDto,
} from './dto/cost-of-living-client.dto';

@Controller('cost-of-living')
export class CostOfLivingController {
  constructor(private readonly costOfLivingService: CostOfLivingService) {}

  @Get('overview')
  getOverview(
    @Query('region') region?: string,
    @Query('refresh') refresh?: string,
  ): Promise<CostOfLivingOverviewClientDto> {
    const forceRefresh = refresh === 'true' || refresh === '1';
    return this.costOfLivingService.getOverview(region, forceRefresh);
  }

  @Get('sources')
  getSourcesCatalog(): SourcesCatalogClientDto {
    return this.costOfLivingService.getSourcesCatalog();
  }

  @Get('sources/probe')
  probeExternalSource(
    @Query('target') target?: SourceProbeTarget,
    @Query('year') year?: string,
    @Query('region') region?: string,
    @Query('code') code?: string,
    @Query('date') date?: string,
    @Query('limit') limit?: string,
  ): Promise<SourceProbeResultClientDto> {
    return this.costOfLivingService.probeExternalSource({
      target: target ?? 'odepa-datastore',
      year: year ? Number(year) : undefined,
      region,
      code,
      date,
      limit: limit ? Number(limit) : undefined,
    });
  }

  @Get('indicators/:code/by-date')
  getIndicatorByDate(
    @Param('code') code: string,
    @Query('date') date?: string,
  ): Promise<IndicatorDateQuoteClientDto> {
    return this.costOfLivingService.getIndicatorByDate(code, date);
  }

  @Get('indicators/:code')
  getIndicatorHistory(
    @Param('code') code: string,
  ): Promise<IndicatorHistoryClientDto> {
    return this.costOfLivingService.getIndicatorHistory(code);
  }

  @Get('food-prices')
  getFoodPrices(
    @Query('region') region?: string,
  ): Promise<{
    selectedRegion: string;
    source: 'live' | 'fallback';
    items: FoodPriceItemClientDto[];
  }> {
    return this.costOfLivingService.getFoodPricesByRegion(region);
  }
}
