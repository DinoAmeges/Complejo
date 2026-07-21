import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { account_status } from '../../common/enums';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private storeRepository: Repository<Store>,
  ) {}

  async create(dto: CreateStoreDto): Promise<Store> {
    const existing = await this.storeRepository.findOne({ where: { slug: dto.slug } });
    if (existing) throw new ConflictException('El slug ya está en uso');
    const store = this.storeRepository.create(dto);
    return this.storeRepository.save(store);
  }

  async findAll(): Promise<Store[]> {
    return this.storeRepository.find({
      relations: ['owner'],
      order: { created_at: 'DESC' },
    });
  }

  async findActive(): Promise<Store[]> {
    return this.storeRepository.find({
      where: { status: account_status.ACTIVE },
      relations: ['owner'],
      order: { is_featured: 'DESC', created_at: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Store> {
    const store = await this.storeRepository.findOne({
      where: { id },
      relations: ['owner'],
    });
    if (!store) throw new NotFoundException('Tienda no encontrada');
    return store;
  }

  async findBySlug(slug: string): Promise<Store> {
    const store = await this.storeRepository.findOne({
      where: { slug },
      relations: ['owner'],
    });
    if (!store) throw new NotFoundException('Tienda no encontrada');
    return store;
  }

  async findByOwner(ownerId: string): Promise<Store[]> {
    return this.storeRepository.find({
      where: { owner_id: ownerId },
      order: { created_at: 'DESC' },
    });
  }

  async update(id: string, dto: Partial<CreateStoreDto>): Promise<Store> {
    const store = await this.findOne(id);
    if (dto.slug && dto.slug !== store.slug) {
      const existing = await this.storeRepository.findOne({ where: { slug: dto.slug } });
      if (existing) throw new ConflictException('El slug ya está en uso');
    }
    Object.assign(store, dto);
    return this.storeRepository.save(store);
  }

  async updateStatus(id: string, status: account_status): Promise<Store> {
    const store = await this.findOne(id);
    store.status = status;
    return this.storeRepository.save(store);
  }

  async remove(id: string): Promise<void> {
    const store = await this.findOne(id);
    await this.storeRepository.remove(store);
  }
}
