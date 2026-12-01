// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateResaleDto, FilterResaleDto } from '../dto/resale.dto';

@Injectable()
export class ResalesService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: FilterResaleDto) {
    const where: any = {};

    if (filters?.traderId) {
      where.traderId = Number(filters.traderId);
    }
    if (filters?.categoryId) {
      where.categoryId = Number(filters.categoryId);
    }
    if (filters?.paymentStatus && filters.paymentStatus !== 'ALL') {
      where.paymentStatus = filters.paymentStatus;
    }
    if (filters?.startDate || filters?.endDate) {
      where.saleDate = {};
      if (filters.startDate) {
        where.saleDate.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.saleDate.lte = new Date(filters.endDate);
      }
    }
    if (filters?.search) {
      where.OR = [
        { invoiceNumber: { contains: filters.search } },
        { notes: { contains: filters.search } },
        { trader: { name: { contains: filters.search } } },
        { category: { name: { contains: filters.search } } },
      ];
    }

    const resales = await this.prisma.resale.findMany({
      where,
      include: {
        trader: true,
        category: true,
        collections: true,
      },
      orderBy: { saleDate: 'desc' },
    });

    const totalSalesValue = resales.reduce((sum, r) => sum + r.totalValue, 0);
    const totalAmountReceived = resales.reduce((sum, r) => sum + r.amountReceived, 0);
    const totalRemainingReceivable = resales.reduce((sum, r) => sum + r.remainingReceivable, 0);

    return {
      resales,
      summary: {
        count: resales.length,
        totalSalesValue,
        totalAmountReceived,
        totalRemainingReceivable,
      },
    };
  }

  async findOne(id: number) {
    const resale = await this.prisma.resale.findUnique({
      where: { id },
      include: {
        trader: true,
        category: true,
        collections: {
          orderBy: { collectionDate: 'desc' },
        },
      },
    });
    if (!resale) {
      throw new NotFoundException(`Resale with ID ${id} not found`);
    }
    return resale;
  }

  async getPendingResalesByTrader(traderId: number) {
    return this.prisma.resale.findMany({
      where: {
        traderId,
        remainingReceivable: { gt: 0 },
      },
      include: {
        category: true,
      },
      orderBy: { saleDate: 'asc' },
    });
  }

  async getAvailableStockForCategory(categoryId: number): Promise<number> {
    // Current Inventory = Opening (0) + Total Purchases - Total Processed Input + Total Processed Output - Total Resales
    const purchasesAgg = await this.prisma.purchase.aggregate({
      _sum: { quantity: true },
      where: { categoryId },
    });
    const totalPurchased = purchasesAgg._sum.quantity || 0;

    const inputProcessedAgg = await this.prisma.processingBatch.aggregate({
      _sum: { inputQuantity: true },
      where: { inputCategoryId: categoryId },
    });
    const totalInputProcessed = inputProcessedAgg._sum.inputQuantity || 0;

    const outputProcessedAgg = await this.prisma.processingBatch.aggregate({
      _sum: { outputQuantity: true },
      where: { outputCategoryId: categoryId },
    });
    const totalOutputProcessed = outputProcessedAgg._sum.outputQuantity || 0;

    const resalesAgg = await this.prisma.resale.aggregate({
      _sum: { quantity: true },
      where: { categoryId },
    });
    const totalSold = resalesAgg._sum.quantity || 0;

    const currentStock = totalPurchased - totalInputProcessed + totalOutputProcessed - totalSold;
    return Math.round(currentStock * 1000) / 1000;
  }

  async create(dto: CreateResaleDto, userName?: string) {
    const trader = await this.prisma.trader.findUnique({
      where: { id: dto.traderId },
    });
    if (!trader) {
      throw new NotFoundException(`Trader with ID ${dto.traderId} not found`);
    }

    const category = await this.prisma.category.findUnique({
      where: { id: dto.categoryId },
    });
    if (!category) {
      throw new NotFoundException(`Category with ID ${dto.categoryId} not found`);
    }

    const quantity = Number(dto.quantity);
    const unitPrice = Number(dto.unitPrice);
    const totalValue = Math.round(quantity * unitPrice * 100) / 100;
    const amountReceived = Math.round(Number(dto.amountReceived || 0) * 100) / 100;

    if (amountReceived > totalValue) {
      throw new BadRequestException(
        `Amount Received ($${amountReceived}) cannot exceed Total Value ($${totalValue})`,
      );
    }

    // Check available inventory
    const availableStock = await this.getAvailableStockForCategory(dto.categoryId);
    if (quantity > availableStock) {
      throw new BadRequestException(
        `Insufficient inventory for "${category.name}". Available stock is ${availableStock} ${category.unitOfMeasure}, but requested sale is ${quantity} ${category.unitOfMeasure}.`,
      );
    }

    const remainingReceivable = Math.round((totalValue - amountReceived) * 100) / 100;

    let paymentStatus = 'PENDING';
    if (amountReceived >= totalValue) {
      paymentStatus = 'PAID';
    } else if (amountReceived > 0) {
      paymentStatus = 'PARTIAL';
    }

    const resale = await this.prisma.resale.create({
      data: {
        saleDate: new Date(dto.saleDate),
        traderId: dto.traderId,
        categoryId: dto.categoryId,
        quantity,
        unitPrice,
        totalValue,
        amountReceived,
        remainingReceivable,
        paymentStatus,
        invoiceNumber: dto.invoiceNumber,
        notes: dto.notes,
      },
      include: {
        trader: true,
        category: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'RESALE',
        entity: 'Resale',
        entityId: resale.id,
        performedBy: userName || 'Ahmed (Trader)',
        details: `Sold ${quantity} ${category.unitOfMeasure} of ${category.name} to ${trader.name} for $${totalValue} (Received: $${amountReceived}, Receivable: $${remainingReceivable})`,
      },
    });

    return resale;
  }

  async delete(id: number) {
    const resale = await this.prisma.resale.findUnique({
      where: { id },
      include: { collections: true },
    });
    if (!resale) {
      throw new NotFoundException(`Resale with ID ${id} not found`);
    }
    if (resale.collections.length > 0) {
      throw new BadRequestException('Cannot delete resale that has existing collection records linked to it');
    }

    const deleted = await this.prisma.resale.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'Resale',
        entityId: id,
        details: `Deleted resale record #${id}`,
      },
    });

    return deleted;
  }
}
