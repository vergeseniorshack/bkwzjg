// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { IsNotEmpty, IsOptional, IsString, IsNumber, Min, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePurchaseDto {
  @ApiProperty({ example: '2026-02-01T10:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  purchaseDate: string;

  @ApiProperty({ example: 1, description: 'Supplier ID' })
  @IsNumber()
  @IsNotEmpty()
  supplierId: number;

  @ApiProperty({ example: 1, description: 'Material Category ID' })
  @IsNumber()
  @IsNotEmpty()
  categoryId: number;

  @ApiProperty({ example: 20.0, description: 'Quantity purchased' })
  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @ApiProperty({ example: 1000.0, description: 'Unit price' })
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiPropertyOptional({ example: 10000.0, description: 'Cash paid upfront' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  amountPaid?: number;

  @ApiPropertyOptional({ example: 'INV-GOLD-2026-01' })
  @IsOptional()
  @IsString()
  invoiceNumber?: string;

  @ApiPropertyOptional({ example: 'Initial raw metal batch purchase' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class FilterPurchaseDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  supplierId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  paymentStatus?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  search?: string;
}
