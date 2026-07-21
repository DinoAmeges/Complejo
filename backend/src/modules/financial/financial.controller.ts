import { Controller, Get, Post, Param, Body, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FinancialService } from './financial.service';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { transaction_type } from '../../common/enums';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('financial')
@ApiBearerAuth()
@Controller('financial')
export class FinancialController {
  constructor(private readonly financialService: FinancialService) {}

  @Post('transactions')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Crear una transacción' })
  createTransaction(@Body() dto: CreateTransactionDto) {
    return this.financialService.createTransaction(dto);
  }

  @Get('transactions')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar todas las transacciones' })
  findAllTransactions() {
    return this.financialService.findAllTransactions();
  }

  @Get('transactions/:id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Obtener transacción por ID' })
  findOneTransaction(@Param('id', ParseUUIDPipe) id: string) {
    return this.financialService.findOneTransaction(id);
  }

  @Get('transactions/type/:type')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar transacciones por tipo' })
  findTransactionsByType(@Param('type') type: transaction_type) {
    return this.financialService.findTransactionsByType(type);
  }

  @Get('summary')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Obtener resumen financiero' })
  getFinancialSummary() {
    return this.financialService.getFinancialSummary();
  }

  @Get('accounts')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar todas las cuentas' })
  findAllAccounts() {
    return this.financialService.findAllAccounts();
  }

  @Get('accounts/:id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Obtener cuenta por ID' })
  findOneAccount(@Param('id', ParseUUIDPipe) id: string) {
    return this.financialService.findOneAccount(id);
  }
}
