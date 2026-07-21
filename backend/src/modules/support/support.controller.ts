import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Query,
  ParseUUIDPipe,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SupportService } from './support.service';
import { Ticket } from './entities/ticket.entity';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('support')
@Controller('support')
export class SupportController {
  constructor(private readonly supportService: SupportService) {}

  @Get('tickets')
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar tickets de soporte (admin/employee)' })
  async findAll(
    @Query('status') status?: string,
    @Query('priority') priority?: string,
    @Query('user_id') user_id?: string,
  ) {
    return this.supportService.findAll({ status, priority, user_id });
  }

  @Get('tickets/my')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar mis tickets de soporte' })
  async findMyTickets(
    @Req() req: any,
    @Query('status') status?: string,
    @Query('priority') priority?: string,
  ) {
    const userId = req.user?.sub || req.user?.id;
    return this.supportService.findAll({ status, priority, user_id: userId });
  }

  @Get('tickets/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener ticket por ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string, @Req() req: any) {
    const ticket = await this.supportService.findOne(id);
    const userId = req.user?.sub || req.user?.id;
    const userRole = req.user?.role;
    if (userRole === user_role.CLIENT && ticket.user_id !== userId) {
      throw new Error('No autorizado para ver este ticket');
    }
    return ticket;
  }

  @Post('tickets')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear ticket de soporte' })
  async create(@Body() data: Partial<Ticket>, @Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    data.user_id = userId;
    return this.supportService.create(data);
  }

  @Put('tickets/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar ticket' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<Ticket>,
  ) {
    return this.supportService.update(id, data);
  }

  @Delete('tickets/:id')
  @Roles(user_role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar ticket' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.supportService.remove(id);
  }
}
