import { Controller, Get, Post, Delete, Body, Param, Query, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ResalesService } from '../services/resales.service';
import { CreateResaleDto, FilterResaleDto } from '../dto/resale.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';

@ApiTags('Resales')
@Controller('resales')
export class ResalesController {
  constructor(private readonly resalesService: ResalesService) {}

  @Get()
  @ApiOperation({ summary: 'Get all resales with optional filtering and receivables' })
  async findAll(@Query() filters: FilterResaleDto) {
    return this.resalesService.findAll(filters);
  }

  @Get('by-trader/:traderId/pending')
  @ApiOperation({ summary: 'Get pending resales with outstanding debt for a trader' })
  async getPendingByTrader(@Param('traderId', ParseIntPipe) traderId: number) {
    return this.resalesService.getPendingResalesByTrader(traderId);
  }

  @Get('stock-check/:categoryId')
  @ApiOperation({ summary: 'Check live available stock for a category' })
  async checkStock(@Param('categoryId', ParseIntPipe) categoryId: number) {
    const available = await this.resalesService.getAvailableStockForCategory(categoryId);
    return { categoryId, availableStock: available };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get resale details by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.resalesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Record a new resale to a trader' })
  async create(@Body() dto: CreateResaleDto, @CurrentUser() user: any) {
    return this.resalesService.create(dto, user?.name);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete a resale transaction' })
  async delete(@Param('id', ParseIntPipe) id: number) {
    return this.resalesService.delete(id);
  }
}
