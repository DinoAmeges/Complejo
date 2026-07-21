import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { SystemConfigService } from './system-config.service';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';
import { Public } from '../../core/decorators/public.decorator';

@ApiTags('config')
@Controller('config')
export class SystemConfigController {
  constructor(private readonly configService: SystemConfigService) {}

  @Public()
  @Get('public')
  @ApiOperation({ summary: 'Obtener configuración pública' })
  async getPublicConfig() {
    return this.configService.findPublic();
  }

  @Get()
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener toda la configuración' })
  async findAll() {
    return this.configService.findAll();
  }

  @Get(':key')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener configuración por key' })
  async findByKey(@Param('key') key: string) {
    return this.configService.findByKey(key);
  }

  @Put(':key')
  @Roles(user_role.ADMIN, user_role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar configuración' })
  async set(
    @Param('key') key: string,
    @Body() body: { value: any; description?: string; is_public?: boolean },
  ) {
    return this.configService.set(key, body.value, body.description, body.is_public);
  }

  @Delete(':key')
  @Roles(user_role.SUPER_ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar configuración' })
  async remove(@Param('key') key: string) {
    await this.configService.remove(key);
    return { message: 'Configuración eliminada' };
  }
}
