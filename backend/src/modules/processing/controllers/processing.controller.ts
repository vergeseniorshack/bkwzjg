// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { Controller, Get, Post, Body, Param, ParseIntPipe, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ProcessingService } from '../services/processing.service';
import { CreateProcessingDto } from '../dto/processing.dto';
import { JwtAuthGuard } from '../../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../auth/decorators/current-user.decorator';

@ApiTags('Processing')
@Controller('processing')
export class ProcessingController {
  constructor(private readonly processingService: ProcessingService) {}

  @Get()
  @ApiOperation({ summary: 'Get all conversion batches with wastage summaries' })
  async findAll() {
    return this.processingService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get processing batch details by ID' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    return this.processingService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Record a new batch conversion & wastage event' })
  async create(@Body() dto: CreateProcessingDto, @CurrentUser() user: any) {
    return this.processingService.create(dto, user?.name);
  }
}
