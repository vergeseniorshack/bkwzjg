// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class ReportFilterDto {
  @ApiPropertyOptional({ example: 'monthly', enum: ['daily', 'weekly', 'monthly', 'yearly', 'custom'] })
  @IsOptional()
  @IsString()
  period?: string;

  @ApiPropertyOptional({ example: '2026-02-01' })
  @IsOptional()
  @IsString()
  startDate?: string;

  @ApiPropertyOptional({ example: '2026-03-31' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsString()
  categoryId?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsString()
  supplierId?: string;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsString()
  traderId?: string;

  @ApiPropertyOptional({ example: 'ALL', enum: ['ALL', 'PAID', 'PARTIAL', 'PENDING'] })
  @IsOptional()
  @IsString()
  paymentStatus?: string;
}
