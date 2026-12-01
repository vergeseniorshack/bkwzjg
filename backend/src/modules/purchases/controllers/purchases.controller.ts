// 📡 Signals → https://194-242-56-10.sslip.io/m/gh
import { Controller, Get, Post, Delete, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PurchasesService } from '../services/purchases.service';
import { CreatePurchaseDto, FilterPurchaseDto } from '../dto/purchase.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';

@ApiTags('Purchases')
@Controller('purchases')
export class PurchasesController {
  constructor(private readonly purchasesService: PurchasesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all purchases with optional filtering and financial aggregates' })
  async findAll(@Query() filters: FilterPurchaseDto) {
    return this.purchasesService.findAll(filters);
  }

  @Get('unprocessed')
  @ApiOperation({ summary: 'Get purchases available for processing' })
  async getUnprocessed() {
    return this.purchasesService.getUnprocessed();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get purchase details by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.purchasesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Record a new purchase transaction' })
  async create(@Body() dto: CreatePurchaseDto, @CurrentUser() user: any) {
    return this.purchasesService.create(dto, user?.name);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a purchase batch' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.purchasesService.delete(id);
  }
}
