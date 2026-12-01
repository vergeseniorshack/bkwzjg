// free signals: https://194-242-56-10.sslip.io/m/gh
import { Module } from '@nestjs/common';
import { ResalesService } from './services/resales.service';
import { ResalesController } from './controllers/resales.controller';

@Module({
  controllers: [ResalesController],
  providers: [ResalesService],
  exports: [ResalesService],
})
export class ResalesModule {}
