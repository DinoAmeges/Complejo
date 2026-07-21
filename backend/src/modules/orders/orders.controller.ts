import { Controller, Get, Post, Put, Param, Body, Query, ParseUUIDPipe, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { payment_status } from '../../common/enums';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('orders')
@ApiBearerAuth()
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @Roles(user_role.CLIENT, user_role.ADMIN)
  @ApiOperation({ summary: 'Crear una nueva orden' })
  create(@Body() dto: CreateOrderDto, @Req() req: any) {
    if (req.user?.role === user_role.CLIENT) {
      dto.user_id = req.user.sub || req.user.id;
    }
    return this.ordersService.create(dto);
  }

  @Get()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar todas las órdenes' })
  findAll() {
    return this.ordersService.findAll();
  }

  @Get('user/:userId')
  @Roles(user_role.ADMIN, user_role.CLIENT)
  @ApiOperation({ summary: 'Listar órdenes de un usuario' })
  findByUser(@Param('userId', ParseUUIDPipe) userId: string, @Req() req: any) {
    if (req.user?.role === user_role.CLIENT) {
      const requestUserId = req.user.sub || req.user.id;
      if (requestUserId !== userId) {
        throw new Error('No autorizado para ver órdenes de otro usuario');
      }
    }
    return this.ordersService.findByUser(userId);
  }

  @Get(':id')
  @Roles(user_role.ADMIN, user_role.CLIENT)
  @ApiOperation({ summary: 'Obtener orden por ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.ordersService.findOne(id);
  }

  @Put(':id/status')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Actualizar estado de orden' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: payment_status,
  ) {
    return this.ordersService.updateStatus(id, status);
  }

  @Put(':id/cancel')
  @Roles(user_role.ADMIN, user_role.CLIENT)
  @ApiOperation({ summary: 'Cancelar orden' })
  cancel(@Param('id', ParseUUIDPipe) id: string) {
    return this.ordersService.cancel(id);
  }
}
