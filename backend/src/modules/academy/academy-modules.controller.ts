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
import { AcademyModulesService } from './academy-modules.service';
import { CourseModule } from './entities/course-module.entity';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('academy')
@ApiBearerAuth()
@Controller('academy/modules')
export class AcademyModulesController {
  constructor(private readonly modulesService: AcademyModulesService) {}

  @Get()
  @ApiOperation({ summary: 'Listar módulos de un curso' })
  async findAll(@Query('course_id') courseId: string) {
    return this.modulesService.findByCourse(courseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener módulo por ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.modulesService.findOne(id);
  }

  @Post()
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiOperation({ summary: 'Crear módulo' })
  async create(@Body() data: Partial<CourseModule>) {
    return this.modulesService.create(data);
  }

  @Put(':id')
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiOperation({ summary: 'Actualizar módulo' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<CourseModule>,
  ) {
    return this.modulesService.update(id, data);
  }

  @Delete(':id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Eliminar módulo' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.modulesService.remove(id);
    return { message: 'Módulo eliminado' };
  }

  @Put('reorder/:courseId')
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiOperation({ summary: 'Reordenar módulos' })
  async reorder(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Body() body: { moduleIds: string[] },
  ) {
    await this.modulesService.reorder(courseId, body.moduleIds);
    return { message: 'Módulos reordenados' };
  }
}
