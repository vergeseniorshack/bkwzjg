// free signals: https://194-242-56-10.sslip.io/m/gh
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';
import { TradersModule } from './modules/traders/traders.module';
import { PurchasesModule } from './modules/purchases/purchases.module';
import { ProcessingModule } from './modules/processing/processing.module';
import { ResalesModule } from './modules/resales/resales.module';
import { CollectionsModule } from './modules/collections/collections.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { ReportsModule } from './modules/reports/reports.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';
import { AuditModule } from './modules/audit/audit.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    CategoriesModule,
    SuppliersModule,
    TradersModule,
    PurchasesModule,
    ProcessingModule,
    ResalesModule,
    CollectionsModule,
    InventoryModule,
    ReportsModule,
    DashboardModule,
    AuditModule,
  ],
})
export class AppModule {}
