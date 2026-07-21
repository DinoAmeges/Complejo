import { Controller, Get, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuditService } from './audit.service';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('audit')
@ApiBearerAuth()
@Controller('audit')
export class AuditController {
  constructor(private readonly auditService: AuditService) {}

  @Get()
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Listar logs de auditoría' })
  findAll() {
    return this.auditService.findAll();
  }

  @Get('entity/:entity')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtener logs por entidad' })
  findByEntity(@Param('entity') entity: string) {
    return this.auditService.findByEntity(entity);
  }

  @Get('user/:userId')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtener logs por usuario' })
  findByUser(@Param('userId') userId: string) {
    return this.auditService.findByUser(userId);
  }

  @Get('action/:action')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiOperation({ summary: 'Obtener logs por acción' })
  findByAction(@Param('action') action: string) {
    return this.auditService.findByAction(action);
  }
}
