import { Controller, Get, Post, Put, Param, Body, Query, ParseUUIDPipe, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BillingService } from './billing.service';
import { CreateInvoiceDto } from './dto/create-invoice.dto';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { invoice_status } from '../../common/enums';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('billing')
@ApiBearerAuth()
@Controller('billing')
export class BillingController {
  constructor(private readonly billingService: BillingService) {}

  @Post('invoices')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Crear una nueva factura' })
  createInvoice(@Body() dto: CreateInvoiceDto) {
    return this.billingService.createInvoice(dto);
  }

  @Get('invoices')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar todas las facturas' })
  findAllInvoices() {
    return this.billingService.findAllInvoices();
  }

  @Get('invoices/:id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Obtener factura por ID' })
  findOneInvoice(@Param('id', ParseUUIDPipe) id: string) {
    return this.billingService.findOneInvoice(id);
  }

  @Put('invoices/:id/status')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Actualizar estado de factura' })
  updateInvoiceStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: invoice_status,
  ) {
    return this.billingService.updateInvoiceStatus(id, status);
  }

  @Post('payments')
  @Roles(user_role.ADMIN, user_role.CLIENT)
  @ApiOperation({ summary: 'Registrar un pago' })
  createPayment(@Body() dto: CreatePaymentDto, @Req() req: any) {
    if (req.user?.role === user_role.CLIENT) {
      dto.user_id = req.user.sub || req.user.id;
    }
    return this.billingService.createPayment(dto);
  }

  @Get('invoices/:id/payments')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar pagos de una factura' })
  findPaymentsByInvoice(@Param('id', ParseUUIDPipe) id: string) {
    return this.billingService.findPaymentsByInvoice(id);
  }

  @Get('payment-methods/:userId')
  @Roles(user_role.ADMIN, user_role.CLIENT)
  @ApiOperation({ summary: 'Listar métodos de pago de un usuario' })
  findPaymentMethods(@Param('userId', ParseUUIDPipe) userId: string, @Req() req: any) {
    const userRole = req.user?.role;
    const requestUserId = req.user?.sub || req.user?.id;
    if (userRole === user_role.CLIENT && requestUserId !== userId) {
      throw new Error('No autorizado para ver métodos de pago de otro usuario');
    }
    return this.billingService.findPaymentMethods(userId);
  }
}
