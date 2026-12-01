import { IsEmail, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LoginDto {
  @ApiProperty({ example: 'ahmed@invledger.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;
}

export class RegisterDto {
  @ApiProperty({ example: 'ahmed@invledger.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ example: 'Ahmed (Wholesale Trader)' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @MinLength(6)
  password: string;

  @ApiPropertyOptional({ example: 'ADMIN', enum: ['ADMIN', 'TRADER', 'ACCOUNTANT', 'STAFF'] })
  @IsOptional()
  @IsString()
  role?: string;
}
