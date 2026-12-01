// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { Module } from '@nestjs/common';
import { ProcessingService } from './services/processing.service';
import { ProcessingController } from './controllers/processing.controller';

@Module({
  controllers: [ProcessingController],
  providers: [ProcessingService],
  exports: [ProcessingService],
})
export class ProcessingModule {}
