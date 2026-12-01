// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../../prisma/prisma.service';
import { CreateProcessingDto } from '../dto/processing.dto';

@Injectable()
export class ProcessingService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    const batches = await this.prisma.processingBatch.findMany({
      include: {
        purchase: {
          include: { supplier: true },
        },
        inputCategory: true,
        outputCategory: true,
      },
      orderBy: { processingDate: 'desc' },
    });

    const totalInputQty = batches.reduce((sum, b) => sum + b.inputQuantity, 0);
    const totalOutputQty = batches.reduce((sum, b) => sum + b.outputQuantity, 0);
    const totalWastage = batches.reduce((sum, b) => sum + b.wastageQuantity, 0);
    const totalProcessingCost = batches.reduce((sum, b) => sum + (b.processingCost || 0), 0);

    return {
      batches,
      summary: {
        count: batches.length,
        totalInputQty,
        totalOutputQty,
        totalWastage,
        totalProcessingCost,
      },
    };
  }

  async findOne(id: number) {
    const batch = await this.prisma.processingBatch.findUnique({
      where: { id },
      include: {
        purchase: {
          include: { supplier: true, category: true },
        },
        inputCategory: true,
        outputCategory: true,
      },
    });
    if (!batch) {
      throw new NotFoundException(`Processing batch with ID ${id} not found`);
    }
    return batch;
  }

  async create(dto: CreateProcessingDto, userName?: string) {
    const inputQty = Number(dto.inputQuantity);
    const outputQty = Number(dto.outputQuantity);

    if (inputQty <= 0) {
      throw new BadRequestException('Input quantity must be greater than 0');
    }

    if (outputQty < 0) {
      throw new BadRequestException('Output quantity cannot be negative');
    }

    if (inputQty < outputQty) {
      throw new BadRequestException(
        `Input Quantity (${inputQty}) must be >= Output Quantity (${outputQty}). You cannot gain material in processing.`,
      );
    }

    const inputCat = await this.prisma.category.findUnique({
      where: { id: dto.inputCategoryId },
    });
    if (!inputCat) {
      throw new NotFoundException(`Input Category with ID ${dto.inputCategoryId} not found`);
    }

    const outputCat = await this.prisma.category.findUnique({
      where: { id: dto.outputCategoryId },
    });
    if (!outputCat) {
      throw new NotFoundException(`Output Category with ID ${dto.outputCategoryId} not found`);
    }

    // Check purchase batch if provided
    if (dto.purchaseId) {
      const purchase = await this.prisma.purchase.findUnique({
        where: { id: dto.purchaseId },
      });
      if (!purchase) {
        throw new NotFoundException(`Purchase batch with ID ${dto.purchaseId} not found`);
      }
      if (purchase.isProcessed) {
        throw new BadRequestException(
          `Purchase batch #${dto.purchaseId} has already been processed (batches can only be processed once).`,
        );
      }
    }

    // Calculate wastage
    const wastageQuantity = Math.round((inputQty - outputQty) * 1000) / 1000;
    const wastagePercentage = inputQty > 0
      ? Math.round(((wastageQuantity / inputQty) * 100) * 100) / 100
      : 0;

    const processingCost = Number(dto.processingCost || 0);

    const batch = await this.prisma.$transaction(async (tx) => {
      const created = await tx.processingBatch.create({
        data: {
          processingDate: new Date(dto.processingDate),
          purchaseId: dto.purchaseId || null,
          inputCategoryId: dto.inputCategoryId,
          inputQuantity: inputQty,
          outputCategoryId: dto.outputCategoryId,
          outputQuantity: outputQty,
          wastageQuantity,
          wastagePercentage,
          processingCost,
          notes: dto.notes,
        },
        include: {
          inputCategory: true,
          outputCategory: true,
          purchase: true,
        },
      });

      if (dto.purchaseId) {
        await tx.purchase.update({
          where: { id: dto.purchaseId },
          data: { isProcessed: true },
        });
      }

      await tx.auditLog.create({
        data: {
          action: 'PROCESS',
          entity: 'ProcessingBatch',
          entityId: created.id,
          performedBy: userName || 'Ahmed (Trader)',
          details: `Processed ${inputQty} ${inputCat.unitOfMeasure} (${inputCat.name}) -> ${outputQty} ${outputCat.unitOfMeasure} (${outputCat.name}) with ${wastageQuantity} ${inputCat.unitOfMeasure} wastage (${wastagePercentage}%)`,
        },
      });

      return created;
    });

    return batch;
  }
}
