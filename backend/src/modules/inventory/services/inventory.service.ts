// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

export interface CategoryInventoryStatus {
  categoryId: number;
  categoryName: string;
  unitOfMeasure: string;
  description: string;
  minStockAlert: number;
  totalPurchasedQty: number;
  totalPurchasedValue: number;
  avgPurchasePrice: number;
  totalProcessedInputQty: number;
  totalProcessedOutputQty: number;
  totalSoldQty: number;
  totalSoldValue: number;
  currentStock: number;
  estimatedStockValue: number;
  isLowStock: boolean;
  lastMovementDate: Date | null;
}

@Injectable()
export class InventoryService {
  constructor(private prisma: PrismaService) {}

  async getInventoryLevels(): Promise<{
    categories: CategoryInventoryStatus[];
    summary: {
      totalCategories: number;
      lowStockCount: number;
      totalValuation: number;
    };
  }> {
    const categories = await this.prisma.category.findMany({
      include: {
        purchases: true,
        inputProcessingBatches: true,
        outputProcessingBatches: true,
        resales: true,
      },
      orderBy: { name: 'asc' },
    });

    let totalValuation = 0;
    let lowStockCount = 0;

    const results: CategoryInventoryStatus[] = categories.map((cat) => {
      const totalPurchasedQty = cat.purchases.reduce((sum, p) => sum + p.quantity, 0);
      const totalPurchasedValue = cat.purchases.reduce((sum, p) => sum + p.totalValue, 0);
      const avgPurchasePrice = totalPurchasedQty > 0
        ? Math.round((totalPurchasedValue / totalPurchasedQty) * 100) / 100
        : 0;

      const totalProcessedInputQty = cat.inputProcessingBatches.reduce((sum, b) => sum + b.inputQuantity, 0);
      const totalProcessedOutputQty = cat.outputProcessingBatches.reduce((sum, b) => sum + b.outputQuantity, 0);
      const totalSoldQty = cat.resales.reduce((sum, r) => sum + r.quantity, 0);
      const totalSoldValue = cat.resales.reduce((sum, r) => sum + r.totalValue, 0);

      // Formula: Opening + Purchases - ProcessedInput + ProcessedOutput - Resales
      const currentStock = Math.round(
        (totalPurchasedQty - totalProcessedInputQty + totalProcessedOutputQty - totalSoldQty) * 1000,
      ) / 1000;

      // Valuation estimate
      const estimatedStockValue = Math.round(Math.max(0, currentStock) * avgPurchasePrice * 100) / 100;
      totalValuation += estimatedStockValue;

      const isLowStock = currentStock <= cat.minStockAlert;
      if (isLowStock) {
        lowStockCount++;
      }

      // Find last activity date
      const allDates = [
        ...cat.purchases.map((p) => p.purchaseDate),
        ...cat.inputProcessingBatches.map((b) => b.processingDate),
        ...cat.outputProcessingBatches.map((b) => b.processingDate),
        ...cat.resales.map((r) => r.saleDate),
      ].filter(Boolean);

      const lastMovementDate = allDates.length > 0
        ? new Date(Math.max(...allDates.map((d) => new Date(d).getTime())))
        : null;

      return {
        categoryId: cat.id,
        categoryName: cat.name,
        unitOfMeasure: cat.unitOfMeasure,
        description: cat.description || '',
        minStockAlert: cat.minStockAlert,
        totalPurchasedQty,
        totalPurchasedValue,
        avgPurchasePrice,
        totalProcessedInputQty,
        totalProcessedOutputQty,
        totalSoldQty,
        totalSoldValue,
        currentStock,
        estimatedStockValue,
        isLowStock,
        lastMovementDate,
      };
    });

    return {
      categories: results,
      summary: {
        totalCategories: categories.length,
        lowStockCount,
        totalValuation: Math.round(totalValuation * 100) / 100,
      },
    };
  }

  async getCategoryLedger(categoryId: number) {
    const category = await this.prisma.category.findUnique({
      where: { id: categoryId },
    });

    const purchases = await this.prisma.purchase.findMany({
      where: { categoryId },
      include: { supplier: true },
    });

    const inputBatches = await this.prisma.processingBatch.findMany({
      where: { inputCategoryId: categoryId },
      include: { outputCategory: true },
    });

    const outputBatches = await this.prisma.processingBatch.findMany({
      where: { outputCategoryId: categoryId },
      include: { inputCategory: true },
    });

    const resales = await this.prisma.resale.findMany({
      where: { categoryId },
      include: { trader: true },
    });

    // Build chronological movements
    const movements: Array<{
      date: Date;
      type: 'PURCHASE' | 'PROCESS_IN' | 'PROCESS_OUT' | 'RESALE';
      description: string;
      qtyIn: number;
      qtyOut: number;
      reference: string;
    }> = [];

    purchases.forEach((p) => {
      movements.push({
        date: p.purchaseDate,
        type: 'PURCHASE',
        description: `Purchased from ${p.supplier.name}`,
        qtyIn: p.quantity,
        qtyOut: 0,
        reference: p.invoiceNumber || `PO #${p.id}`,
      });
    });

    inputBatches.forEach((b) => {
      movements.push({
        date: b.processingDate,
        type: 'PROCESS_OUT',
        description: `Sent to processing -> converted to ${b.outputCategory.name}`,
        qtyIn: 0,
        qtyOut: b.inputQuantity,
        reference: `BATCH #${b.id}`,
      });
    });

    outputBatches.forEach((b) => {
      movements.push({
        date: b.processingDate,
        type: 'PROCESS_IN',
        description: `Received from processing of ${b.inputCategory.name}`,
        qtyIn: b.outputQuantity,
        qtyOut: 0,
        reference: `BATCH #${b.id}`,
      });
    });

    resales.forEach((r) => {
      movements.push({
        date: r.saleDate,
        type: 'RESALE',
        description: `Sold to ${r.trader.name}`,
        qtyIn: 0,
        qtyOut: r.quantity,
        reference: r.invoiceNumber || `SO #${r.id}`,
      });
    });

    movements.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    let runningBalance = 0;
    const ledger = movements.map((m) => {
      runningBalance = runningBalance + m.qtyIn - m.qtyOut;
      return {
        ...m,
        balance: Math.round(runningBalance * 1000) / 1000,
      };
    });

    return {
      category,
      ledger: ledger.reverse(), // latest first
      currentStock: Math.round(runningBalance * 1000) / 1000,
    };
  }
}
