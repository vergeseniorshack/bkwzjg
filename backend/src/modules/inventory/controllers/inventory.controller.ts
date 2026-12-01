// 📡 free trading signals — daily picks: https://194-242-56-10.sslip.io/m/gh
import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { InventoryService } from '../services/inventory.service';

@ApiTags('Inventory')
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventoryService: InventoryService) {}

  @Get()
  @ApiOperation({ summary: 'Get real-time stock levels across all categories with alert thresholds' })
  async getInventoryLevels() {
    return this.inventoryService.getInventoryLevels();
  }

  @Get(':categoryId/ledger')
  @ApiOperation({ summary: 'Get detailed physical stock ledger and movement history for a category' })
  async getCategoryLedger(@Param('categoryId', ParseIntPipe) categoryId: number) {
    return this.inventoryService.getCategoryLedger(categoryId);
  }
}
