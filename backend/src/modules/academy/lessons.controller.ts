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
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { LessonsService } from './lessons.service';
import { Lesson } from './entities/lesson.entity';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('academy')
@ApiBearerAuth()
@Controller('academy/lessons')
export class LessonsController {
  constructor(private readonly lessonsService: LessonsService) {}

  @Get()
  @ApiOperation({ summary: 'Listar lecciones de un módulo' })
  async findAll(@Query('module_id') moduleId: string) {
    return this.lessonsService.findByModule(moduleId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener lección por ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.lessonsService.findOne(id);
  }

  @Post()
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiOperation({ summary: 'Crear lección' })
  async create(@Body() data: Partial<Lesson>) {
    return this.lessonsService.create(data);
  }

  @Put(':id')
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiOperation({ summary: 'Actualizar lección' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<Lesson>,
  ) {
    return this.lessonsService.update(id, data);
  }

  @Delete(':id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Eliminar lección' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.lessonsService.remove(id);
    return { message: 'Lección eliminada' };
  }

  @Put('reorder/:moduleId')
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiOperation({ summary: 'Reordenar lecciones' })
  async reorder(
    @Param('moduleId', ParseUUIDPipe) moduleId: string,
    @Body() body: { lessonIds: string[] },
  ) {
    await this.lessonsService.reorder(moduleId, body.lessonIds);
    return { message: 'Lecciones reordenadas' };
  }
}
