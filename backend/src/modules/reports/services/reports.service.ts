import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { ReportFilterDto } from '../dto/report.dto';

@Injectable()
export class ReportsService {
  constructor(private prisma: PrismaService) {}

  private getDateRange(filters?: ReportFilterDto): { start: Date; end: Date; label: string } {
    const now = new Date();
    const period = filters?.period?.toLowerCase() || 'monthly';

    if (filters?.startDate && filters?.endDate) {
      return {
        start: new Date(filters.startDate),
        end: new Date(new Date(filters.endDate).setHours(23, 59, 59, 999)),
        label: `Custom: ${filters.startDate} to ${filters.endDate}`,
      };
    }

    if (period === 'daily') {
      const start = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
      return { start, end, label: `Daily (${start.toLocaleDateString()})` };
    }

    if (period === 'weekly') {
      const curr = new Date(now);
      const first = curr.getDate() - curr.getDay();
      const start = new Date(curr.setDate(first));
      start.setHours(0, 0, 0, 0);
      const end = new Date(curr.setDate(first + 6));
      end.setHours(23, 59, 59, 999);
      return { start, end, label: `Weekly (${start.toLocaleDateString()} - ${end.toLocaleDateString()})` };
    }

    if (period === 'yearly') {
      const start = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
      const end = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
      return { start, end, label: `Yearly (${now.getFullYear()})` };
    }

    // Default: Monthly (or year-to-date if in test scenario)
    // To accommodate test sample data in Feb/Mar 2026, let's allow wide current month or specified period
    const start = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return { start, end, label: `Monthly (${monthNames[now.getMonth()]} ${now.getFullYear()})` };
  }

  async getDualTrackReport(filters?: ReportFilterDto) {
    const { start, end, label } = this.getDateRange(filters);

    const categoryId = filters?.categoryId ? Number(filters.categoryId) : undefined;
    const supplierId = filters?.supplierId ? Number(filters.supplierId) : undefined;
    const traderId = filters?.traderId ? Number(filters.traderId) : undefined;
    const paymentStatus = filters?.paymentStatus && filters.paymentStatus !== 'ALL' ? filters.paymentStatus : undefined;

    // 1. Fetch categories
    const categories = await this.prisma.category.findMany({
      where: categoryId ? { id: categoryId } : undefined,
      include: {
        purchases: {
          where: {
            purchaseDate: { gte: start, lte: end },
            ...(supplierId && { supplierId }),
            ...(paymentStatus && { paymentStatus }),
          },
        },
        inputProcessingBatches: {
          where: {
            processingDate: { gte: start, lte: end },
          },
        },
        outputProcessingBatches: {
          where: {
            processingDate: { gte: start, lte: end },
          },
        },
        resales: {
          where: {
            saleDate: { gte: start, lte: end },
            ...(traderId && { traderId }),
            ...(paymentStatus && { paymentStatus }),
          },
        },
      },
    });

    // 2. Fetch all-time prior to `start` to calculate opening balances
    const itemFlowReport = await Promise.all(
      categories.map(async (cat) => {
        // Opening purchases
        const priorPurchases = await this.prisma.purchase.aggregate({
          _sum: { quantity: true },
          where: { categoryId: cat.id, purchaseDate: { lt: start } },
        });
        const priorInput = await this.prisma.processingBatch.aggregate({
          _sum: { inputQuantity: true },
          where: { inputCategoryId: cat.id, processingDate: { lt: start } },
        });
        const priorOutput = await this.prisma.processingBatch.aggregate({
          _sum: { outputQuantity: true },
          where: { outputCategoryId: cat.id, processingDate: { lt: start } },
        });
        const priorSold = await this.prisma.resale.aggregate({
          _sum: { quantity: true },
          where: { categoryId: cat.id, saleDate: { lt: start } },
        });

        const openingInventory = Math.max(
          0,
          Math.round(
            ((priorPurchases._sum.quantity || 0) -
              (priorInput._sum.inputQuantity || 0) +
              (priorOutput._sum.outputQuantity || 0) -
              (priorSold._sum.quantity || 0)) * 1000,
          ) / 1000,
        );

        const periodPurchasedQty = cat.purchases.reduce((sum, p) => sum + p.quantity, 0);
        const periodPurchasedValue = cat.purchases.reduce((sum, p) => sum + p.totalValue, 0);
        const periodProcessedInput = cat.inputProcessingBatches.reduce((sum, b) => sum + b.inputQuantity, 0);
        const periodProcessedOutput = cat.outputProcessingBatches.reduce((sum, b) => sum + b.outputQuantity, 0);
        const periodWastage = cat.inputProcessingBatches.reduce((sum, b) => sum + b.wastageQuantity, 0);
        const periodSoldQty = cat.resales.reduce((sum, r) => sum + r.quantity, 0);
        const periodSoldValue = cat.resales.reduce((sum, r) => sum + r.totalValue, 0);

        const closingInventory = Math.round(
          (openingInventory + periodPurchasedQty - periodProcessedInput + periodProcessedOutput - periodSoldQty) * 1000,
        ) / 1000;

        return {
          categoryId: cat.id,
          categoryName: cat.name,
          unitOfMeasure: cat.unitOfMeasure,
          openingInventory,
          purchases: periodPurchasedQty,
          purchasesValue: periodPurchasedValue,
          processedInput: periodProcessedInput,
          processedOutput: periodProcessedOutput,
          wastage: periodWastage,
          sold: periodSoldQty,
          soldValue: periodSoldValue,
          closingInventory,
        };
      }),
    );

    // 3. Financial Money Flow queries
    const purchases = await this.prisma.purchase.findMany({
      where: {
        purchaseDate: { gte: start, lte: end },
        ...(categoryId && { categoryId }),
        ...(supplierId && { supplierId }),
        ...(paymentStatus && { paymentStatus }),
      },
      include: { supplier: true, category: true },
    });

    const resales = await this.prisma.resale.findMany({
      where: {
        saleDate: { gte: start, lte: end },
        ...(categoryId && { categoryId }),
        ...(traderId && { traderId }),
        ...(paymentStatus && { paymentStatus }),
      },
      include: { trader: true, category: true, collections: true },
    });

    const processingBatches = await this.prisma.processingBatch.findMany({
      where: {
        processingDate: { gte: start, lte: end },
        ...(categoryId && {
          OR: [{ inputCategoryId: categoryId }, { outputCategoryId: categoryId }],
        }),
      },
      include: { inputCategory: true, outputCategory: true },
    });

    const collections = await this.prisma.collection.findMany({
      where: {
        collectionDate: { gte: start, lte: end },
        ...(traderId && { traderId }),
      },
      include: { trader: true, resale: { include: { category: true } } },
    });

    // Money Flow Aggregates
    const totalPurchasesValue = purchases.reduce((sum, p) => sum + p.totalValue, 0);
    const totalPaidToSuppliers = purchases.reduce((sum, p) => sum + p.amountPaid, 0);
    const totalPayablesOutstanding = purchases.reduce((sum, p) => sum + p.remainingPayable, 0);

    const totalSalesValue = resales.reduce((sum, r) => sum + r.totalValue, 0);
    const totalReceivedFromTraders = resales.reduce((sum, r) => sum + r.amountReceived, 0);
    const totalReceivablesOutstanding = resales.reduce((sum, r) => sum + r.remainingReceivable, 0);

    const totalCollectionsAmount = collections.reduce((sum, c) => sum + c.amountCollected, 0);
    const totalProcessingCosts = processingBatches.reduce((sum, b) => sum + (b.processingCost || 0), 0);

    // Approximate Net Trade Profit
    const estimatedGrossProfit = Math.round((totalSalesValue - totalPurchasesValue) * 100) / 100;
    const netCashFlow = Math.round(
      (totalReceivedFromTraders + totalCollectionsAmount - totalPaidToSuppliers - totalProcessingCosts) * 100,
    ) / 100;

    return {
      period: {
        key: filters?.period || 'monthly',
        label,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
      },
      moneyFlow: {
        totalPurchasesValue: Math.round(totalPurchasesValue * 100) / 100,
        totalPaidToSuppliers: Math.round(totalPaidToSuppliers * 100) / 100,
        totalPayablesOutstanding: Math.round(totalPayablesOutstanding * 100) / 100,
        totalSalesValue: Math.round(totalSalesValue * 100) / 100,
        totalReceivedFromTraders: Math.round(totalReceivedFromTraders * 100) / 100,
        totalReceivablesOutstanding: Math.round(totalReceivablesOutstanding * 100) / 100,
        totalCollectionsAmount: Math.round(totalCollectionsAmount * 100) / 100,
        totalProcessingCosts: Math.round(totalProcessingCosts * 100) / 100,
        estimatedGrossProfit,
        netCashFlow,
      },
      itemFlow: itemFlowReport,
      details: {
        purchases,
        resales,
        processingBatches,
        collections,
      },
    };
  }
}
