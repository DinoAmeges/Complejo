import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Course } from './entities/course.entity';
import { CourseModule } from './entities/course-module.entity';
import { Lesson } from './entities/lesson.entity';
import { Enrollment } from './entities/enrollment.entity';
import { LessonProgress } from './entities/lesson-progress.entity';
import { Evaluation } from './entities/evaluation.entity';
import { EvaluationSubmission } from './entities/evaluation-submission.entity';
import { Certificate } from './entities/certificate.entity';
import { AcademyService } from './academy.service';
import { AcademyController } from './academy.controller';
import { AcademyModulesService } from './academy-modules.service';
import { AcademyModulesController } from './academy-modules.controller';
import { LessonsService } from './lessons.service';
import { LessonsController } from './lessons.controller';
import { EnrollmentsService } from './enrollments.service';
import { EnrollmentsController } from './enrollments.controller';
import { User } from '../users/user.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Course,
      CourseModule,
      Lesson,
      Enrollment,
      LessonProgress,
      Evaluation,
      EvaluationSubmission,
      Certificate,
      User,
    ]),
  ],
  controllers: [
    AcademyController,
    AcademyModulesController,
    LessonsController,
    EnrollmentsController,
  ],
  providers: [
    AcademyService,
    AcademyModulesService,
    LessonsService,
    EnrollmentsService,
  ],
  exports: [
    TypeOrmModule,
    AcademyService,
    AcademyModulesService,
    LessonsService,
    EnrollmentsService,
  ],
})
export class AcademyModule {}
