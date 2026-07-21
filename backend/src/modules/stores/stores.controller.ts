import { Controller, Get, Post, Put, Delete, Param, Body, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { StoresService } from './stores.service';
import { CreateStoreDto } from './dto/create-store.dto';
import { account_status } from '../../common/enums';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('stores')
@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Post()
  @ApiBearerAuth()
  @Roles(user_role.ADMIN, user_role.PROVIDER)
  @ApiOperation({ summary: 'Crear una tienda' })
  create(@Body() dto: CreateStoreDto) {
    return this.storesService.create(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las tiendas' })
  findAll() {
    return this.storesService.findAll();
  }

  @Get('active')
  @ApiOperation({ summary: 'Listar tiendas activas' })
  findActive() {
    return this.storesService.findActive();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener tienda por ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.storesService.findOne(id);
  }

  @Get('slug/:slug')
  @ApiOperation({ summary: 'Obtener tienda por slug' })
  findBySlug(@Param('slug') slug: string) {
    return this.storesService.findBySlug(slug);
  }

  @Get('owner/:ownerId')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener tiendas de un propietario' })
  findByOwner(@Param('ownerId', ParseUUIDPipe) ownerId: string) {
    return this.storesService.findByOwner(ownerId);
  }

  @Put(':id')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN, user_role.PROVIDER)
  @ApiOperation({ summary: 'Actualizar tienda' })
  update(@Param('id', ParseUUIDPipe) id: string, @Body() dto: Partial<CreateStoreDto>) {
    return this.storesService.update(id, dto);
  }

  @Put(':id/status')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Actualizar estado de tienda' })
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body('status') status: account_status,
  ) {
    return this.storesService.updateStatus(id, status);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Eliminar tienda' })
  remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.storesService.remove(id);
  }
}
