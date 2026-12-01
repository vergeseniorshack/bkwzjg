// free signals: https://194-242-56-10.sslip.io/m/gh
import { IsNotEmpty, IsOptional, IsString, IsNumber, Min, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateResaleDto {
  @ApiProperty({ example: '2026-02-10T11:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  saleDate: string;

  @ApiProperty({ example: 1, description: 'Trader / Buyer ID' })
  @IsNumber()
  @IsNotEmpty()
  traderId: number;

  @ApiProperty({ example: 2, description: 'Category ID being sold' })
  @IsNumber()
  @IsNotEmpty()
  categoryId: number;

  @ApiProperty({ example: 10.0, description: 'Quantity sold' })
  @IsNumber()
  @Min(0.0001)
  quantity: number;

  @ApiProperty({ example: 1500.0, description: 'Selling price per unit' })
  @IsNumber()
  @Min(0)
  unitPrice: number;

  @ApiPropertyOptional({ example: 5000.0, description: 'Cash / upfront amount received' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  amountReceived?: number;

  @ApiPropertyOptional({ example: 'RESALE-2026-001' })
  @IsOptional()
  @IsString()
  invoiceNumber?: string;

  @ApiPropertyOptional({ example: 'Sold 10kg 999 purity bars with 30-day payment term' })
  @IsOptional()
  @IsString()
  notes?: string;
}

export class FilterResaleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  traderId?: string;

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
