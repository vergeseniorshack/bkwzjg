// free signals: https://194-242-56-10.sslip.io/m/gh
import { IsNotEmpty, IsOptional, IsString, IsEmail } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateSupplierDto {
  @ApiProperty({ example: 'Apex Minerals Corp' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'John Vance' })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiPropertyOptional({ example: '+1-555-0192' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'orders@apexminerals.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: '100 Mining District, West Ridge' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'GST-US-9918273' })
  @IsOptional()
  @IsString()
  gstTin?: string;
}

export class UpdateSupplierDto {
  @ApiPropertyOptional({ example: 'Apex Minerals Corp' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ example: 'John Vance' })
  @IsOptional()
  @IsString()
  contactPerson?: string;

  @ApiPropertyOptional({ example: '+1-555-0192' })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional({ example: 'orders@apexminerals.com' })
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional({ example: '100 Mining District, West Ridge' })
  @IsOptional()
  @IsString()
  address?: string;

  @ApiPropertyOptional({ example: 'GST-US-9918273' })
  @IsOptional()
  @IsString()
  gstTin?: string;
}
