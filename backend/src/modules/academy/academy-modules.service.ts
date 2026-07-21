import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CourseModule } from './entities/course-module.entity';

@Injectable()
export class AcademyModulesService {
  constructor(
    @InjectRepository(CourseModule)
    private moduleRepository: Repository<CourseModule>,
  ) {}

  async findByCourse(courseId: string): Promise<CourseModule[]> {
    return this.moduleRepository.find({
      where: { course_id: courseId },
      order: { sort_order: 'ASC' },
    });
  }

  async findOne(id: string): Promise<CourseModule> {
    const mod = await this.moduleRepository.findOne({ where: { id } });
    if (!mod) throw new NotFoundException('Módulo no encontrado');
    return mod;
  }

  async create(data: Partial<CourseModule>): Promise<CourseModule> {
    const mod = this.moduleRepository.create(data);
    return this.moduleRepository.save(mod);
  }

  async update(id: string, data: Partial<CourseModule>): Promise<CourseModule> {
    const mod = await this.findOne(id);
    Object.assign(mod, data);
    return this.moduleRepository.save(mod);
  }

  async remove(id: string): Promise<void> {
    const mod = await this.findOne(id);
    await this.moduleRepository.remove(mod);
  }

  async reorder(courseId: string, moduleIds: string[]): Promise<void> {
    for (let i = 0; i < moduleIds.length; i++) {
      await this.moduleRepository.update(moduleIds[i], { sort_order: i });
    }
  }
}
