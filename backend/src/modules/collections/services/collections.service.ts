import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCollectionDto } from '../dto/collection.dto';

@Injectable()
export class CollectionsService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const collections = await this.prisma.collection.findMany({
      include: {
        trader: true,
        resale: {
          include: { category: true },
        },
      },
      orderBy: { collectionDate: 'desc' },
    });

    const totalCollected = collections.reduce((sum, c) => sum + c.amountCollected, 0);

    return {
      collections,
      summary: {
        count: collections.length,
        totalCollected,
      },
    };
  }

  async findOne(id: number) {
    const collection = await this.prisma.collection.findUnique({
      where: { id },
      include: {
        trader: true,
        resale: {
          include: { category: true },
        },
      },
    });
    if (!collection) {
      throw new NotFoundException(`Collection with ID ${id} not found`);
    }
    return collection;
  }

  async create(dto: CreateCollectionDto, userName?: string) {
    const amount = Math.round(Number(dto.amountCollected) * 100) / 100;
    if (amount <= 0) {
      throw new BadRequestException('Amount collected must be greater than 0');
    }

    const trader = await this.prisma.trader.findUnique({
      where: { id: dto.traderId },
    });
    if (!trader) {
      throw new NotFoundException(`Trader with ID ${dto.traderId} not found`);
    }

    const resale = await this.prisma.resale.findUnique({
      where: { id: dto.resaleId },
    });
    if (!resale) {
      throw new NotFoundException(`Resale with ID ${dto.resaleId} not found`);
    }

    if (resale.traderId !== dto.traderId) {
      throw new BadRequestException('The selected resale does not belong to the selected trader');
    }

    if (amount > resale.remainingReceivable) {
      throw new BadRequestException(
        `Amount collected ($${amount}) exceeds remaining receivable ($${resale.remainingReceivable}) on Resale #${resale.id}`,
      );
    }

    const result = await this.prisma.$transaction(async (tx) => {
      // 1. Create collection record
      const collection = await tx.collection.create({
        data: {
          collectionDate: new Date(dto.collectionDate),
          traderId: dto.traderId,
          resaleId: dto.resaleId,
          amountCollected: amount,
          paymentMethod: dto.paymentMethod || 'Cash',
          referenceNumber: dto.referenceNumber,
          notes: dto.notes,
        },
        include: {
          trader: true,
          resale: true,
        },
      });

      // 2. Update Resale remaining receivable & payment status
      const newRemainingReceivable = Math.round((resale.remainingReceivable - amount) * 100) / 100;
      const newPaymentStatus = newRemainingReceivable <= 0 ? 'PAID' : 'PARTIAL';

      await tx.resale.update({
        where: { id: dto.resaleId },
        data: {
          remainingReceivable: newRemainingReceivable,
          paymentStatus: newPaymentStatus,
        },
      });

      // 3. Audit log
      await tx.auditLog.create({
        data: {
          action: 'COLLECTION',
          entity: 'Collection',
          entityId: collection.id,
          performedBy: userName || 'Ahmed (Trader)',
          details: `Collected $${amount} from ${trader.name} for Resale #${resale.id} (New remaining debt: $${newRemainingReceivable})`,
        },
      });

      return collection;
    });

    return result;
  }
}
