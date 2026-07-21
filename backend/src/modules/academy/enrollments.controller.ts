import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Param,
  Body,
  Req,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EnrollmentsService } from './enrollments.service';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('academy')
@ApiBearerAuth()
@Controller('academy/enrollments')
export class EnrollmentsController {
  constructor(private readonly enrollmentsService: EnrollmentsService) {}

  @Get('my')
  @ApiOperation({ summary: 'Mis inscripciones' })
  async myEnrollments(@Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    return this.enrollmentsService.findByUser(userId);
  }

  @Get('course/:courseId')
  @ApiOperation({ summary: 'Inscripciones de un curso' })
  async courseEnrollments(@Param('courseId', ParseUUIDPipe) courseId: string) {
    return this.enrollmentsService.findByCourse(courseId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener inscripción por ID' })
  async findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.enrollmentsService.findOne(id);
  }

  @Get(':id/progress')
  @ApiOperation({ summary: 'Obtener progreso de inscripción' })
  async getProgress(@Param('id', ParseUUIDPipe) id: string) {
    return this.enrollmentsService.getProgress(id);
  }

  @Post('enroll/:courseId')
  @ApiOperation({ summary: 'Inscribirse en un curso' })
  async enroll(
    @Param('courseId', ParseUUIDPipe) courseId: string,
    @Req() req: any,
  ) {
    const userId = req.user?.sub || req.user?.id;
    return this.enrollmentsService.enroll(userId, courseId);
  }

  @Put(':id/progress')
  @ApiOperation({ summary: 'Actualizar progreso de lección' })
  async updateProgress(
    @Param('id', ParseUUIDPipe) enrollmentId: string,
    @Body() body: { lessonId: string; completed: boolean },
  ) {
    return this.enrollmentsService.updateProgress(enrollmentId, body.lessonId, body.completed);
  }

  @Delete(':id')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Eliminar inscripción' })
  async remove(@Param('id', ParseUUIDPipe) id: string) {
    await this.enrollmentsService.remove(id);
    return { message: 'Inscripción eliminada' };
  }
}
