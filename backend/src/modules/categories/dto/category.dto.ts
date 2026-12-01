// 📡 Trading signals: https://194-242-56-10.sslip.io/m/gh
import { IsNotEmpty, IsOptional, IsString, IsNumber, Min } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Gold Raw', description: 'Unique category name' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'kg', description: 'Unit of measure (e.g. kg, pieces, headcount, bars)' })
  @IsString()
  @IsNotEmpty()
  unitOfMeasure: string;

  @ApiPropertyOptional({ example: 'Raw unrefined gold bullion/scrap' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 5.0, description: 'Minimum stock alert threshold' })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStockAlert?: number;
}

export class UpdateCategoryDto {
  @ApiPropertyOptional({ example: 'Gold Raw' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'kg' })
  @IsOptional()
  @IsString()
  unitOfMeasure?: string;

  @ApiPropertyOptional({ example: 'Updated description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ example: 5.0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  minStockAlert?: number;
}
