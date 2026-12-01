import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getDashboardSummary() {
    // 1. Overall Totals
    const purchases = await this.prisma.purchase.findMany({
      include: { supplier: true, category: true },
      orderBy: { purchaseDate: 'desc' },
    });

    const resales = await this.prisma.resale.findMany({
      include: { trader: true, category: true },
      orderBy: { saleDate: 'desc' },
    });

    const collections = await this.prisma.collection.findMany({
      include: { trader: true, resale: { include: { category: true } } },
      orderBy: { collectionDate: 'desc' },
    });

    const batches = await this.prisma.processingBatch.findMany({
      include: { inputCategory: true, outputCategory: true, purchase: true },
      orderBy: { processingDate: 'desc' },
    });

    const categories = await this.prisma.category.findMany({
      include: {
        purchases: true,
        inputProcessingBatches: true,
        outputProcessingBatches: true,
        resales: true,
      },
    });

    // Totals
    const totalPurchases = purchases.reduce((sum, p) => sum + p.totalValue, 0);
    const totalSales = resales.reduce((sum, r) => sum + r.totalValue, 0);
    const totalPayables = purchases.reduce((sum, p) => sum + p.remainingPayable, 0);
    const totalReceivables = resales.reduce((sum, r) => sum + r.remainingReceivable, 0);
    const totalCollected = collections.reduce((sum, c) => sum + c.amountCollected, 0);
    const totalProcessingCost = batches.reduce((sum, b) => sum + (b.processingCost || 0), 0);
    const grossMargin = totalSales - totalPurchases;

    // Inventory status & alerts
    let lowStockCount = 0;
    let totalStockValuation = 0;

    const inventoryBreakdown = categories.map((cat) => {
      const purchasedQty = cat.purchases.reduce((s, p) => s + p.quantity, 0);
      const purchasedVal = cat.purchases.reduce((s, p) => s + p.totalValue, 0);
      const avgPrice = purchasedQty > 0 ? purchasedVal / purchasedQty : 0;

      const inputQty = cat.inputProcessingBatches.reduce((s, b) => s + b.inputQuantity, 0);
      const outputQty = cat.outputProcessingBatches.reduce((s, b) => s + b.outputQuantity, 0);
      const soldQty = cat.resales.reduce((s, r) => s + r.quantity, 0);

      const currentStock = Math.round((purchasedQty - inputQty + outputQty - soldQty) * 1000) / 1000;
      const stockValuation = Math.round(Math.max(0, currentStock) * avgPrice * 100) / 100;
      totalStockValuation += stockValuation;

      const isLow = currentStock <= cat.minStockAlert;
      if (isLow) lowStockCount++;

      return {
        id: cat.id,
        name: cat.name,
        unitOfMeasure: cat.unitOfMeasure,
        currentStock,
        minStockAlert: cat.minStockAlert,
        isLowStock: isLow,
        stockValuation,
      };
    });

    // Monthly aggregation for charts (months 1-12)
    const monthlyDataMap: { [key: string]: { month: string; purchases: number; sales: number; collections: number; margin: number } } = {};
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    // Initialize 2026 months
    months.forEach((m) => {
      monthlyDataMap[m] = { month: m, purchases: 0, sales: 0, collections: 0, margin: 0 };
    });

    purchases.forEach((p) => {
      const m = months[new Date(p.purchaseDate).getMonth()];
      if (monthlyDataMap[m]) monthlyDataMap[m].purchases += p.totalValue;
    });

    resales.forEach((r) => {
      const m = months[new Date(r.saleDate).getMonth()];
      if (monthlyDataMap[m]) monthlyDataMap[m].sales += r.totalValue;
    });

    collections.forEach((c) => {
      const m = months[new Date(c.collectionDate).getMonth()];
      if (monthlyDataMap[m]) monthlyDataMap[m].collections += c.amountCollected;
    });

    Object.keys(monthlyDataMap).forEach((m) => {
      monthlyDataMap[m].margin = monthlyDataMap[m].sales - monthlyDataMap[m].purchases;
    });

    const monthlyTrends = Object.values(monthlyDataMap);

    // Recent activity feed (combined & sorted)
    const recentActivity = [
      ...purchases.slice(0, 5).map((p) => ({
        id: `P-${p.id}`,
        type: 'PURCHASE',
        date: p.purchaseDate,
        title: `Bought ${p.quantity} ${p.category.unitOfMeasure} of ${p.category.name}`,
        subtitle: `Supplier: ${p.supplier.name}`,
        amount: p.totalValue,
        status: p.paymentStatus,
      })),
      ...batches.slice(0, 5).map((b) => ({
        id: `B-${b.id}`,
        type: 'PROCESS',
        date: b.processingDate,
        title: `Processed ${b.inputQuantity} ${b.inputCategory.unitOfMeasure} -> ${b.outputQuantity} ${b.outputCategory.unitOfMeasure}`,
        subtitle: `Wastage: ${b.wastageQuantity} (${b.wastagePercentage}%)`,
        amount: b.processingCost || 0,
        status: 'COMPLETED',
      })),
      ...resales.slice(0, 5).map((r) => ({
        id: `R-${r.id}`,
        type: 'RESALE',
        date: r.saleDate,
        title: `Sold ${r.quantity} ${r.category.unitOfMeasure} of ${r.category.name}`,
        subtitle: `Trader: ${r.trader.name}`,
        amount: r.totalValue,
        status: r.paymentStatus,
      })),
      ...collections.slice(0, 5).map((c) => ({
        id: `C-${c.id}`,
        type: 'COLLECTION',
        date: c.collectionDate,
        title: `Collected debt from ${c.trader.name}`,
        subtitle: `Method: ${c.paymentMethod || 'Cash'} (Ref: ${c.referenceNumber || 'N/A'})`,
        amount: c.amountCollected,
        status: 'COLLECTED',
      })),
    ]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10);

    return {
      kpis: {
        totalPurchases: Math.round(totalPurchases * 100) / 100,
        totalSales: Math.round(totalSales * 100) / 100,
        totalReceivables: Math.round(totalReceivables * 100) / 100,
        totalPayables: Math.round(totalPayables * 100) / 100,
        totalCollected: Math.round(totalCollected * 100) / 100,
        totalProcessingCost: Math.round(totalProcessingCost * 100) / 100,
        grossMargin: Math.round(grossMargin * 100) / 100,
        totalStockValuation: Math.round(totalStockValuation * 100) / 100,
        lowStockCount,
      },
      inventoryBreakdown,
      monthlyTrends,
      recentActivity,
    };
  }
}
