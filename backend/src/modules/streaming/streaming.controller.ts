import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  NotFoundException,
  ParseUUIDPipe,
  Req,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { StreamingService } from './entities/streaming-service.entity';
import { StreamingAccount } from './entities/streaming-account.entity';
import { StreamingSubscription } from './entities/streaming-subscription.entity';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';
import { Public } from '../../core/decorators/public.decorator';

@ApiTags('streaming')
@Controller('streaming')
export class StreamingController {
  constructor(
    @InjectRepository(StreamingService)
    private serviceRepository: Repository<StreamingService>,
    @InjectRepository(StreamingAccount)
    private accountRepository: Repository<StreamingAccount>,
    @InjectRepository(StreamingSubscription)
    private subscriptionRepository: Repository<StreamingSubscription>,
  ) {}

  @Public()
  @Get('services')
  @ApiOperation({ summary: 'Listar servicios de streaming' })
  async findAllServices() {
    return this.serviceRepository.find({ order: { sort_order: 'ASC' } });
  }

  @Public()
  @Get('services/:id')
  @ApiOperation({ summary: 'Obtener servicio por ID' })
  async findOneService(@Param('id', ParseUUIDPipe) id: string) {
    const service = await this.serviceRepository.findOne({ where: { id } });
    if (!service) throw new NotFoundException('Servicio no encontrado');
    return service;
  }

  @Post('services')
  @Roles(user_role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear servicio de streaming' })
  async createService(@Body() data: Partial<StreamingService>) {
    const service = this.serviceRepository.create(data);
    return this.serviceRepository.save(service);
  }

  @Put('services/:id')
  @Roles(user_role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar servicio de streaming' })
  async updateService(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<StreamingService>,
  ) {
    const service = await this.serviceRepository.findOne({ where: { id } });
    if (!service) throw new NotFoundException('Servicio no encontrado');
    Object.assign(service, data);
    return this.serviceRepository.save(service);
  }

  @Delete('services/:id')
  @Roles(user_role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar servicio de streaming' })
  async removeService(@Param('id', ParseUUIDPipe) id: string) {
    const service = await this.serviceRepository.findOne({ where: { id } });
    if (!service) throw new NotFoundException('Servicio no encontrado');
    await this.serviceRepository.remove(service);
    return { message: 'Servicio eliminado' };
  }

  @Get('accounts')
  @Roles(user_role.ADMIN, user_role.PROVIDER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar cuentas de streaming' })
  async findAllAccounts(@Req() req: any) {
    const userRole = req.user?.role;
    const userId = req.user?.sub || req.user?.id;
    if (userRole === user_role.PROVIDER) {
      return this.accountRepository.find({
        where: { provider_id: userId },
        relations: ['service'],
      });
    }
    return this.accountRepository.find({ relations: ['service'] });
  }

  @Get('accounts/:id')
  @Roles(user_role.ADMIN, user_role.PROVIDER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener cuenta de streaming por ID' })
  async findOneAccount(@Param('id', ParseUUIDPipe) id: string) {
    const account = await this.accountRepository.findOne({ where: { id }, relations: ['service'] });
    if (!account) throw new NotFoundException('Cuenta no encontrada');
    return account;
  }

  @Post('accounts')
  @Roles(user_role.PROVIDER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear cuenta de streaming' })
  async createAccount(@Body() data: Partial<StreamingAccount>) {
    const account = this.accountRepository.create(data);
    return this.accountRepository.save(account);
  }

  @Put('accounts/:id')
  @Roles(user_role.ADMIN, user_role.PROVIDER)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar cuenta de streaming' })
  async updateAccount(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<StreamingAccount>,
    @Req() req: any,
  ) {
    const account = await this.accountRepository.findOne({ where: { id } });
    if (!account) throw new NotFoundException('Cuenta no encontrada');

    const userRole = req.user?.role;
    const userId = req.user?.sub || req.user?.id;
    if (userRole === user_role.PROVIDER && account.provider_id !== userId) {
      throw new NotFoundException('Cuenta no encontrada');
    }

    const allowedFields = ['email', 'password_encrypted', 'profile_name', 'profile_pin', 'purchase_price', 'selling_price', 'expires_at', 'notes', 'metadata'];
    const safeData: Record<string, any> = {};
    for (const key of allowedFields) {
      if ((data as any)[key] !== undefined) {
        safeData[key] = (data as any)[key];
      }
    }

    Object.assign(account, safeData);
    return this.accountRepository.save(account);
  }

  @Delete('accounts/:id')
  @Roles(user_role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar cuenta de streaming' })
  async removeAccount(@Param('id', ParseUUIDPipe) id: string) {
    const account = await this.accountRepository.findOne({ where: { id } });
    if (!account) throw new NotFoundException('Cuenta no encontrada');
    await this.accountRepository.remove(account);
    return { message: 'Cuenta eliminada' };
  }
}
