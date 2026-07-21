import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Lesson } from './entities/lesson.entity';

@Injectable()
export class LessonsService {
  constructor(
    @InjectRepository(Lesson)
    private lessonRepository: Repository<Lesson>,
  ) {}

  async findByModule(moduleId: string): Promise<Lesson[]> {
    return this.lessonRepository.find({
      where: { module_id: moduleId },
      order: { sort_order: 'ASC' },
    });
  }

  async findOne(id: string): Promise<Lesson> {
    const lesson = await this.lessonRepository.findOne({ where: { id } });
    if (!lesson) throw new NotFoundException('Lección no encontrada');
    return lesson;
  }

  async create(data: Partial<Lesson>): Promise<Lesson> {
    const lesson = this.lessonRepository.create(data);
    return this.lessonRepository.save(lesson);
  }

  async update(id: string, data: Partial<Lesson>): Promise<Lesson> {
    const lesson = await this.findOne(id);
    Object.assign(lesson, data);
    return this.lessonRepository.save(lesson);
  }

  async remove(id: string): Promise<void> {
    const lesson = await this.findOne(id);
    await this.lessonRepository.remove(lesson);
  }

  async reorder(moduleId: string, lessonIds: string[]): Promise<void> {
    for (let i = 0; i < lessonIds.length; i++) {
      await this.lessonRepository.update(lessonIds[i], { sort_order: i });
    }
  }
}
