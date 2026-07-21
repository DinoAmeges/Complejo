import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course } from './entities/course.entity';

@Injectable()
export class AcademyService {
  constructor(
    @InjectRepository(Course)
    private courseRepository: Repository<Course>,
  ) {}

  async findAll(filters?: { level?: string; instructor_id?: string; is_published?: boolean }) {
    const query = this.courseRepository.createQueryBuilder('c');
    query.leftJoinAndSelect('c.instructor', 'instructor');

    if (filters?.level) {
      query.andWhere('c.level = :level', { level: filters.level });
    }
    if (filters?.instructor_id) {
      query.andWhere('c.instructor_id = :instructor_id', { instructor_id: filters.instructor_id });
    }
    if (filters?.is_published !== undefined) {
      query.andWhere('c.is_published = :is_published', { is_published: filters.is_published });
    }

    query.orderBy('c.created_at', 'DESC');
    return query.getMany();
  }

  async findOne(id: string) {
    const course = await this.courseRepository.findOne({
      where: { id },
      relations: ['instructor'],
    });
    if (!course) throw new NotFoundException('Course not found');
    return course;
  }

  async create(data: Partial<Course>) {
    const course = this.courseRepository.create(data);
    return this.courseRepository.save(course);
  }

  async update(id: string, data: Partial<Course>) {
    const course = await this.findOne(id);
    Object.assign(course, data);
    return this.courseRepository.save(course);
  }

  async remove(id: string) {
    const course = await this.findOne(id);
    await this.courseRepository.remove(course);
    return { message: 'Course deleted' };
  }
}
