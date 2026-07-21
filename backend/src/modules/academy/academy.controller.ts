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
import { AcademyService } from './academy.service';
import { Course } from './entities/course.entity';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('academy')
@Controller('academy')
export class AcademyController {
  constructor(private readonly academyService: AcademyService) {}

  @Get('courses')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Listar cursos' })
  async findAll(
    @Query('level') level?: string,
    @Query('instructor_id') instructor_id?: string,
    @Query('is_published') is_published?: boolean,
  ) {
    return this.academyService.findAll({ level, instructor_id, is_published });
  }

  @Get('courses/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener curso por ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.academyService.findOne(id);
  }

  @Post('courses')
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Crear curso' })
  async create(@Body() data: Partial<Course>) {
    return this.academyService.create(data);
  }

  @Put('courses/:id')
  @Roles(user_role.ADMIN, user_role.EMPLOYEE)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar curso' })
  async update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() data: Partial<Course>,
  ) {
    return this.academyService.update(id, data);
  }

  @Delete('courses/:id')
  @Roles(user_role.ADMIN)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Eliminar curso' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    return this.academyService.remove(id);
  }
}
