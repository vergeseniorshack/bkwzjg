// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { IsNotEmpty, IsOptional, IsString, IsNumber, Min, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateProcessingDto {
  @ApiProperty({ example: '2026-02-05T14:30:00.000Z' })
  @IsDateString()
  @IsNotEmpty()
  processingDate: string;

  @ApiPropertyOptional({ example: 1, description: 'Optional Purchase batch ID to convert' })
  @IsOptional()
  @IsNumber()
  purchaseId?: number;

  @ApiProperty({ example: 1, description: 'Raw/Input Material Category ID' })
  @IsNumber()
  @IsNotEmpty()
  inputCategoryId: number;

  @ApiProperty({ example: 20.0, description: 'Raw quantity entering processing' })
  @IsNumber()
  @Min(0.0001)
  inputQuantity: number;

  @ApiProperty({ example: 2, description: 'Processed/Finished Category ID' })
  @IsNumber()
  @IsNotEmpty()
  outputCategoryId: number;

  @ApiProperty({ example: 18.0, description: 'Processed finished quantity coming out' })
  @IsNumber()
  @Min(0)
  outputQuantity: number;

  @ApiPropertyOptional({ example: 500.0, description: 'Optional processing/labor/overhead cost' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  processingCost?: number;

  @ApiPropertyOptional({ example: 'Smelting & assay refining with 10% dross slag loss' })
  @IsOptional()
  @IsString()
  notes?: string;
}
