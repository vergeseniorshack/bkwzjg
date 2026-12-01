// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateCategoryDto, UpdateCategoryDto } from '../dto/category.dto';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { name: 'asc' },
    });
  }

  async findOne(id: number) {
    const category = await this.prisma.category.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            purchases: true,
            resales: true,
            inputProcessingBatches: true,
            outputProcessingBatches: true,
          },
        },
      },
    });
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async create(dto: CreateCategoryDto) {
    const existing = await this.prisma.category.findUnique({
      where: { name: dto.name },
    });
    if (existing) {
      throw new ConflictException(`Category with name "${dto.name}" already exists`);
    }
    const created = await this.prisma.category.create({
      data: {
        name: dto.name,
        unitOfMeasure: dto.unitOfMeasure,
        description: dto.description,
        minStockAlert: dto.minStockAlert !== undefined ? Number(dto.minStockAlert) : 5,
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'CREATE',
        entity: 'Category',
        entityId: created.id,
        details: `Created category ${created.name} (${created.unitOfMeasure})`,
      },
    });

    return created;
  }

  async update(id: number, dto: UpdateCategoryDto) {
    await this.findOne(id);
    if (dto.name) {
      const existing = await this.prisma.category.findUnique({
        where: { name: dto.name },
      });
      if (existing && existing.id !== id) {
        throw new ConflictException(`Another category with name "${dto.name}" already exists`);
      }
    }

    const updated = await this.prisma.category.update({
      where: { id },
      data: {
        ...(dto.name && { name: dto.name }),
        ...(dto.unitOfMeasure && { unitOfMeasure: dto.unitOfMeasure }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.minStockAlert !== undefined && { minStockAlert: Number(dto.minStockAlert) }),
      },
    });

    await this.prisma.auditLog.create({
      data: {
        action: 'UPDATE',
        entity: 'Category',
        entityId: updated.id,
        details: `Updated category ${updated.name}`,
      },
    });

    return updated;
  }

  async remove(id: number) {
    const cat = await this.findOne(id);
    const count = cat._count;
    if (
      count.purchases > 0 ||
      count.resales > 0 ||
      count.inputProcessingBatches > 0 ||
      count.outputProcessingBatches > 0
    ) {
      throw new BadRequestException(
        `Cannot delete category "${cat.name}" because it is linked to transactions or processing batches`,
      );
    }

    const deleted = await this.prisma.category.delete({ where: { id } });

    await this.prisma.auditLog.create({
      data: {
        action: 'DELETE',
        entity: 'Category',
        entityId: id,
        details: `Deleted category ${cat.name}`,
      },
    });

    return deleted;
  }
}
