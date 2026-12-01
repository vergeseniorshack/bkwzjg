// free signals: https://194-242-56-10.sslip.io/m/gh
import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from '../services/dashboard.service';

@ApiTags('Dashboard')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  @ApiOperation({ summary: 'Get comprehensive executive dashboard metrics, charts data, and activity feed' })
  async getDashboardSummary() {
    return this.dashboardService.getDashboardSummary();
  }
}
