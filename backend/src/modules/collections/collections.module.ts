// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { Module } from '@nestjs/common';
import { CollectionsService } from './services/collections.service';
import { CollectionsController } from './controllers/collections.controller';

@Module({
  controllers: [CollectionsController],
  providers: [CollectionsService],
  exports: [CollectionsService],
})
export class CollectionsModule {}
