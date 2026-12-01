// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import { IsNotEmpty, IsOptional, IsString, IsNumber, Min, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCollectionDto {
  @ApiProperty({ example: '2026-02-20T16:00:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  collectionDate: string;

  @ApiProperty({ example: 1, description: 'Trader ID paying debt' })
  @IsNumber()
  @IsNotEmpty()
  traderId: number;

  @ApiProperty({ example: 1, description: 'Resale ID to collect against' })
  @IsNumber()
  @IsNotEmpty()
  resaleId: number;

  @ApiProperty({ example: 5000.0, description: 'Amount collected' })
  @IsNumber()
  @Min(0.01)
  amountCollected: number;

  @ApiPropertyOptional({ example: 'Bank Transfer', enum: ['Cash', 'Bank Transfer', 'Check'] })
  @IsOptional()
  @IsString()
  paymentMethod?: string;

  @ApiPropertyOptional({ example: 'WIRE-NOOR-88219' })
  @IsOptional()
  @IsString()
  referenceNumber?: string;

  @ApiPropertyOptional({ example: 'Settlement payment for February batch' })
  @IsOptional()
  @IsString()
  notes?: string;
}
