import {
  Controller,
  Get,
  Put,
  Delete,
  Param,
  Body,
  NotFoundException,
  ParseUUIDPipe,
  ForbiddenException,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('users')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  @Get()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar todos los usuarios' })
  async findAll() {
    const users = await this.userRepository.find({
      select: ['id', 'email', 'first_name', 'last_name', 'role', 'is_active', 'created_at'],
      order: { created_at: 'DESC' },
    });
    return users;
  }

  @Get(':id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Obtener usuario por ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      select: ['id', 'email', 'first_name', 'last_name', 'phone', 'role', 'is_active', 'created_at'],
    });
    if (!user) throw new NotFoundException('Usuario no encontrado');
    return user;
  }

  @Put(':id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Actualizar usuario' })
  async update(@Param('id', ParseUUIDPipe) id: string, @Body() data: Record<string, any>) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    const allowedFields = ['first_name', 'last_name', 'email', 'phone', 'role', 'is_active'];
    const safeData: Record<string, any> = {};
    for (const key of allowedFields) {
      if (data[key] !== undefined) {
        safeData[key] = data[key];
      }
    }

    Object.assign(user, safeData);
    return this.userRepository.save(user);
  }

  @Delete(':id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Eliminar usuario (soft delete)' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    user.is_active = false;
    await this.userRepository.save(user);
    return { message: 'Usuario desactivado' };
  }
}
