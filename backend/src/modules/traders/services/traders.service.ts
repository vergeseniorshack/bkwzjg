// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateTraderDto, UpdateTraderDto } from '../dto/trader.dto';

@Injectable()
export class TradersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const traders = await this.prisma.trader.findMany({
      include: {
        resales: {
          select: {
            id: true,
            totalValue: true,
            amountReceived: true,
            remainingReceivable: true,
            paymentStatus: true,
          },
        },
        collections: {
          select: {
            id: true,
            amountCollected: true,
          },
        },
      },
      orderBy: { name: 'asc' },
    });

    return traders.map((trader) => {
      const totalPurchasedByTrader = trader.resales.reduce((sum, r) => sum + r.totalValue, 0);
      const totalOutstanding = trader.resales.reduce((sum, r) => sum + r.remainingReceivable, 0);
      const totalCollections = trader.collections.reduce((sum, c) => sum + c.amountCollected, 0);

      return {
        ...trader,
        totalPurchasedByTrader,
        totalOutstanding,
        totalCollections,
        creditLimit: trader.creditLimit || 0,
        isOverCreditLimit: (trader.creditLimit || 0) > 0 && totalOutstanding > (trader.creditLimit || 0),
      };
    });
  }

  async findOne(id: number) {
    const trader = await this.prisma.trader.findUnique({
      where: { id },
      include: {
        resales: {
          include: { category: true, collections: true },
          orderBy: { saleDate: 'desc' },
        },
        collections: {
          include: { resale: { include: { category: true } } },
          orderBy: { collectionDate: 'desc' },
        },
      },
    });

    if (!trader) {
      throw new NotFoundException(`Trader with ID ${id} not found`);
    }

    const totalPurchasedByTrader = trader.resales.reduce((sum, r) => sum + r.totalValue, 0);
    const totalOutstanding = trader.resales.reduce((sum, r) => sum + r.remainingReceivable, 0);

    return {
      ...trader,
      totalPurchasedByTrader,
      totalOutstanding,
      isOverCreditLimit: (trader.creditLimit || 0) > 0 && totalOutstanding > (trader.creditLimit || 0),
    };
  }

  async create(dto: CreateTraderDto) {
    const created = await this.prisma.trader.create({
      data: {
        name: dto.name,
        contactPerson: dto.contactPerson,
        phone: dto.phone,
        email: dto.email,
        address: dto.address,
        gstTin: dto.gstTin,
        creditLimit: dto.creditLimit !== undefined ? Number(dto.creditLimit) : 0,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'Trader',
        entityId: created.id,
        details: `Created buyer/trader ${created.name}`,
      },
    });

    return created;
  }

  async update(id: number, dto: UpdateTraderDto) {
    await this.findOne(id);
    const updated = await this.prisma.trader.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.contactPerson !== undefined && { contactPerson: dto.contactPerson }),
        ...(dto.phone !== undefined && { phone: dto.phone }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.address !== undefined && { address: dto.address }),
        ...(dto.gstTin !== undefined && { gstTin: dto.gstTin }),
        ...(dto.creditLimit !== undefined && { creditLimit: Number(dto.creditLimit) }),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'Trader',
        entityId: updated.id,
        details: `Updated buyer/trader ${updated.name}`,
      },
    });

    return updated;
  }

  async remove(id: number) {
    const trader = await this.prisma.trader.findUnique({
      where: { id },
      include: { resales: true },
    });
    if (!trader) {
      throw new NotFoundException(`Trader with ID ${id} not found`);
    }
    if (trader.resales.length > 0) {
      throw new BadRequestException(
        `Cannot delete trader "${trader.name}" with existing sales history (${trader.resales.length} transactions)`,
      );
    }

    const deleted = await this.prisma.trader.delete({ where: { id } });

    await this.prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'Trader',
        entityId: id,
        details: `Deleted trader ${trader.name}`,
      },
    });

    return deleted;
  }
}
