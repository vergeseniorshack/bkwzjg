// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateSupplierDto, UpdateSupplierDto } from '../dto/supplier.dto';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.supplier.findMany({
      include: {
        _count: {
          select: { purchases: true },
        },
      },
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        purchases: {
          include: { category: true },
          orderBy: { purchaseDate: 'desc' },
        },
      },
    });
    if (!supplier) {
      throw new NotFoundException(`Supplier with ID ${id} not found`);
    }
    return supplier;
  }

  async create(dto: CreateSupplierDto) {
    const created = await this.prisma.supplier.create({
      data: dto,
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'Supplier',
        entityId: created.id,
        details: `Created supplier ${created.name}`,
      },
    });

    return created;
  }

  async update(id: number, dto: UpdateSupplierDto) {
    await this.findOne(id);
    const updated = await this.prisma.supplier.update({
      where: { id },
      data: dto,
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'Supplier',
        entityId: updated.id,
        details: `Updated supplier ${updated.name}`,
      },
    });

    return updated;
  }

  async remove(id: number) {
    const supplier = await this.findOne(id);
    if (supplier.purchases.length > 0) {
      throw new BadRequestException(
        `Cannot delete supplier "${supplier.name}" with existing purchase history (${supplier.purchases.length} purchases)`,
      );
    }

    const deleted = await this.prisma.supplier.delete({ where: { id } });

    await this.prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'Supplier',
        entityId: id,
        details: `Deleted supplier ${supplier.name}`,
      },
    });

    return deleted;
  }
}
