import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('analytics')
@ApiBearerAuth()
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get('dashboard')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtener estadísticas del dashboard' })
  async getDashboardStats() {
    return this.analyticsService.getDashboardStats();
  }

  @Get('revenue')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtener estadísticas de ingresos' })
  async getRevenueStats() {
    return this.analyticsService.getRevenueStats();
  }

  @Get('users')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtener estadísticas de usuarios' })
  async getUserStats() {
    return this.analyticsService.getUserStats();
  }
}
