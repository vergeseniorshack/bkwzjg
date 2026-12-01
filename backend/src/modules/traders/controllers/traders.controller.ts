// free signals: https://194-242-56-10.sslip.io/m/gh
import { Controller, Get, Post, Put, Delete, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TradersService } from '../services/traders.service';
import { CreateTraderDto, UpdateTraderDto } from '../dto/trader.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';

@ApiTags('Traders')
@Controller('traders')
export class TradersController {
  constructor(private readonly tradersService: TradersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all traders/buyers with debt balances' })
  async findAll() {
    return this.tradersService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get trader by ID with full transaction ledger' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tradersService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create a new trader' })
  async create(@Body() dto: CreateTraderDto) {
    return this.tradersService.create(dto);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update trader' })
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTraderDto,
  ) {
    return this.tradersService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete trader' })
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.tradersService.remove(id);
  }
}
