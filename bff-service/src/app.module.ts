import { Module } from '@nestjs/common';
import { CostOfLivingModule } from './modules/cost-of-living/cost-of-living.module';

@Module({
  imports: [CostOfLivingModule],
})
export class AppModule {}
