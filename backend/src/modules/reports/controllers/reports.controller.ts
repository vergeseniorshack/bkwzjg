import { Controller, Get, Query } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ReportsService } from '../services/reports.service';
import { ReportFilterDto } from '../dto/report.dto';

@ApiTags('Reports')
@Controller('reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  @Get()
  @ApiOperation({ summary: 'Get unified dual-track report (Item Flow + Money Flow) with time/entity filters' })
  async getDualTrackReport(@Query() filters: ReportFilterDto) {
    return this.reportsService.getDualTrackReport(filters);
  }
}
