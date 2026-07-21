import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Enrollment } from './entities/enrollment.entity';
import { LessonProgress } from './entities/lesson-progress.entity';
import { Lesson } from './entities/lesson.entity';
import { Course } from './entities/course.entity';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment)
    private enrollmentRepository: Repository<Enrollment>,
    @InjectRepository(LessonProgress)
    private progressRepository: Repository<LessonProgress>,
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}

  async findByUser(userId: string): Promise<Enrollment[]> {
    return this.enrollmentRepository.find({
      where: { user_id: userId },
      relations: ['course'],
      order: { last_accessed_at: 'DESC' },
    });
  }

  async findByCourse(courseId: string): Promise<Enrollment[]> {
    return this.enrollmentRepository.find({
      where: { course_id: courseId },
      relations: ['user'],
      order: { enrolled_at: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Enrollment> {
    const enrollment = await this.enrollmentRepository.findOne({
      where: { id },
      relations: ['course', 'user'],
    });
    if (!enrollment) throw new NotFoundException('Inscripción no encontrada');
    return enrollment;
  }

  async findUserCourseEnrollment(userId: string, courseId: string): Promise<Enrollment | null> {
    return this.enrollmentRepository.findOne({
      where: { user_id: userId, course_id: courseId },
    });
  }

  async enroll(userId: string, courseId: string): Promise<Enrollment> {
    const existing = await this.findUserCourseEnrollment(userId, courseId);
    if (existing) throw new BadRequestException('Ya estás inscrito en este curso');

    const enrollment = this.enrollmentRepository.create({
      user_id: userId,
      course_id: courseId,
      progress: 0,
    });

    const saved = await this.enrollmentRepository.save(enrollment);

    await this.courseRepository.increment({ id: courseId }, 'total_students', 1);

    return saved;
  }

  async updateProgress(enrollmentId: string, lessonId: string, completed: boolean): Promise<LessonProgress> {
    const enrollment = await this.findOne(enrollmentId);

    let progress = await this.progressRepository.findOne({
      where: { enrollment_id: enrollmentId, lesson_id: lessonId },
    });

    if (!progress) {
      progress = this.progressRepository.create({
        enrollment_id: enrollmentId,
        lesson_id: lessonId,
        is_completed: completed,
        completed_at: completed ? new Date() : undefined,
      });
    } else {
      progress.is_completed = completed;
      if (completed && !progress.completed_at) {
        progress.completed_at = new Date();
      }
    }

    await this.progressRepository.save(progress);

    const totalLessons = await this.lessonRepository
      .createQueryBuilder('l')
      .innerJoin('l.module', 'm')
      .where('m.course_id = :courseId', { courseId: enrollment.course_id })
      .getCount();

    const completedLessons = await this.progressRepository
      .createQueryBuilder('lp')
      .innerJoin('lp.enrollment', 'e')
      .where('e.id = :enrollmentId', { enrollmentId })
      .andWhere('lp.is_completed = true')
      .getCount();

    const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;

    enrollment.progress = progressPercent;
    enrollment.last_accessed_at = new Date();
    if (progressPercent === 100) {
      enrollment.completed_at = new Date();
    }
    await this.enrollmentRepository.save(enrollment);

    return progress;
  }

  async getProgress(enrollmentId: string): Promise<LessonProgress[]> {
    return this.progressRepository.find({
      where: { enrollment_id: enrollmentId },
      relations: ['lesson'],
      order: { created_at: 'ASC' },
    });
  }

  async remove(id: string): Promise<void> {
    const enrollment = await this.findOne(id);
    await this.enrollmentRepository.remove(enrollment);
  }
}
