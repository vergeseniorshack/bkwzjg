// free signals: https://194-242-56-10.sslip.io/m/gh
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreatePurchaseDto, FilterPurchaseDto } from '../dto/purchase.dto';

@Injectable()
export class PurchasesService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters?: FilterPurchaseDto) {
    const where: any = {};

    if (filters?.supplierId) {
      where.supplierId = Number(filters.supplierId);
    }
    if (filters?.categoryId) {
      where.categoryId = Number(filters.categoryId);
    }
    if (filters?.paymentStatus && filters.paymentStatus !== 'ALL') {
      where.paymentStatus = filters.paymentStatus;
    }
    if (filters?.startDate || filters?.endDate) {
      where.purchaseDate = {};
      if (filters.startDate) {
        where.purchaseDate.gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        where.purchaseDate.lte = new Date(filters.endDate);
      }
    }
    if (filters?.search) {
      where.OR = [
        { invoiceNumber: { contains: filters.search } },
        { notes: { contains: filters.search } },
        { supplier: { name: { contains: filters.search } } },
        { category: { name: { contains: filters.search } } },
      ];
    }

    const purchases = await this.prisma.purchase.findMany({
      where,
      include: {
        supplier: true,
        category: true,
        processingBatches: true,
      },
      orderBy: { purchaseDate: 'desc' },
    });

    const totalPurchasedValue = purchases.reduce((sum, p) => sum + p.totalValue, 0);
    const totalAmountPaid = purchases.reduce((sum, p) => sum + p.amountPaid, 0);
    const totalOutstandingPayable = purchases.reduce((sum, p) => sum + p.remainingPayable, 0);

    return {
      purchases,
      summary: {
        count: purchases.length,
        totalPurchasedValue,
        totalAmountPaid,
        totalOutstandingPayable,
      },
    };
  }

  async findOne(id: number) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: {
        supplier: true,
        category: true,
        processingBatches: {
          include: {
            inputCategory: true,
            outputCategory: true,
          },
        },
      },
    });
    if (!purchase) {
      throw new NotFoundException(`Purchase with ID ${id} not found`);
    }
    return purchase;
  }

  async getUnprocessed() {
    return this.prisma.purchase.findMany({
      where: {
        isProcessed: false,
      },
      include: {
        supplier: true,
        category: true,
      },
      orderBy: { purchaseDate: 'desc' },
    });
  }

  async create(dto: CreatePurchaseDto, userName?: string) {
    // 1. Verify supplier & category existence
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: dto.supplierId },
    });
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID ${dto.supplierId} not found`);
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
    const amountPaid = Math.round(Number(dto.amountPaid || 0) * 100) / 100;

    if (amountPaid > totalValue) {
      throw new BadRequestException(
        `Amount Paid ($${amountPaid}) cannot exceed Total Value ($${totalValue})`,
      );
    }

    const remainingPayable = Math.round((totalValue - amountPaid) * 100) / 100;

    let paymentStatus = 'PENDING';
    if (amountPaid >= totalValue) {
      paymentStatus = 'PAID';
    } else if (amountPaid > 0) {
      paymentStatus = 'PARTIAL';
    }

    const purchase = await this.prisma.purchase.create({
      data: {
        purchaseDate: new Date(dto.purchaseDate),
        supplierId: dto.supplierId,
        categoryId: dto.categoryId,
        quantity,
        unitPrice,
        totalValue,
        amountPaid,
        remainingPayable,
        paymentStatus,
        invoiceNumber: dto.invoiceNumber,
        notes: dto.notes,
      },
      include: {
        supplier: true,
        category: true,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'PURCHASE',
        entity: 'Purchase',
        entityId: purchase.id,
        performedBy: userName || 'Ahmed (Trader)',
        details: `Purchased ${quantity} ${category.unitOfMeasure} of ${category.name} from ${supplier.name} for $${totalValue} (Paid: $${amountPaid}, Payable: $${remainingPayable})`,
      },
    });

    return purchase;
  }

  async delete(id: number) {
    const purchase = await this.prisma.purchase.findUnique({
      where: { id },
      include: { processingBatches: true },
    });
    if (!purchase) {
      throw new NotFoundException(`Purchase with ID ${id} not found`);
    }
    if (purchase.processingBatches.length > 0) {
      throw new BadRequestException('Cannot delete purchase that has already been converted in a processing batch');
    }

    const deleted = await this.prisma.purchase.delete({ where: { id } });
    await this.prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'Purchase',
        entityId: id,
        details: `Deleted purchase batch #${id}`,
      },
    });

    return deleted;
  }
}
