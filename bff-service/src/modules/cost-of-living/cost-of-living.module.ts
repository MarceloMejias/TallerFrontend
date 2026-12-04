import { HttpModule } from '@nestjs/axios';
import { Module } from '@nestjs/common';
import { CostOfLivingController } from './cost-of-living.controller';
import { CostOfLivingService } from './cost-of-living.service';

@Module({
  imports: [
    HttpModule.register({
      timeout: 6000,
      maxRedirects: 3,
    }),
  ],
  controllers: [CostOfLivingController],
  providers: [CostOfLivingService],
})
export class CostOfLivingModule {}
