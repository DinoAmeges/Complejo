import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { SystemConfig } from './system-config.entity';

@Injectable()
export class SystemConfigService {
  constructor(
    @InjectRepository(SystemConfig)
    private configRepository: Repository<SystemConfig>,
  ) {}

  async findAll(): Promise<SystemConfig[]> {
    return this.configRepository.find({ order: { key: 'ASC' } });
  }

  async findPublic(): Promise<SystemConfig[]> {
    return this.configRepository.find({
      where: { is_public: true },
      order: { key: 'ASC' },
    });
  }

  async findByKey(key: string): Promise<SystemConfig> {
    const config = await this.configRepository.findOne({ where: { key } });
    if (!config) throw new NotFoundException(`Config '${key}' not found`);
    return config;
  }

  async get(key: string): Promise<any> {
    const config = await this.findByKey(key);
    return config.value;
  }

  async set(key: string, value: any, description?: string, isPublic?: boolean): Promise<SystemConfig> {
    let config = await this.configRepository.findOne({ where: { key } });
    if (config) {
      config.value = value;
      if (description) config.description = description;
      if (isPublic !== undefined) config.is_public = isPublic;
    } else {
      config = this.configRepository.create({ key, value, description, is_public: isPublic || false });
    }
    return this.configRepository.save(config);
  }

  async remove(key: string): Promise<void> {
    const config = await this.findByKey(key);
    await this.configRepository.remove(config);
  }
}
