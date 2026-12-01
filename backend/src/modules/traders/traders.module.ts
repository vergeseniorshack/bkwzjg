// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { Module } from '@nestjs/common';
import { TradersService } from './services/traders.service';
import { TradersController } from './controllers/traders.controller';

@Module({
  controllers: [TradersController],
  providers: [TradersService],
  exports: [TradersService],
})
export class TradersModule {}
