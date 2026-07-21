import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { Promotion } from './entities/promotion.entity';
import { Coupon } from './entities/coupon.entity';
import { CreatePromotionDto } from './dto/create-promotion.dto';

@Injectable()
export class PromotionsService {
  constructor(
    @InjectRepository(Promotion)
    private promotionRepository: Repository<Promotion>,
    @InjectRepository(Coupon)
    private couponRepository: Repository<Coupon>,
  ) {}

  async createPromotion(dto: CreatePromotionDto): Promise<Promotion> {
    const promotion = this.promotionRepository.create({
      ...dto,
      start_date: new Date(dto.start_date),
      end_date: new Date(dto.end_date),
    });
    return this.promotionRepository.save(promotion);
  }

  async findAllPromotions(): Promise<Promotion[]> {
    return this.promotionRepository.find({ order: { created_at: 'DESC' } });
  }

  async findActivePromotions(): Promise<Promotion[]> {
    const now = new Date();
    return this.promotionRepository.find({
      where: {
        is_active: true,
        start_date: MoreThan(now),
      },
      order: { created_at: 'DESC' },
    });
  }

  async findOnePromotion(id: string): Promise<Promotion> {
    const promotion = await this.promotionRepository.findOne({ where: { id } });
    if (!promotion) throw new NotFoundException('Promoción no encontrada');
    return promotion;
  }

  async updatePromotion(id: string, dto: Partial<CreatePromotionDto>): Promise<Promotion> {
    const promotion = await this.findOnePromotion(id);
    Object.assign(promotion, dto);
    return this.promotionRepository.save(promotion);
  }

  async createCoupon(code: string, dto: Partial<Coupon>): Promise<Coupon> {
    const existing = await this.couponRepository.findOne({ where: { code: code.toUpperCase() } });
    if (existing) throw new ConflictException('El código de cupón ya existe');
    const coupon = this.couponRepository.create({ ...dto, code: code.toUpperCase() });
    return this.couponRepository.save(coupon);
  }

  async validateCoupon(code: string): Promise<Coupon> {
    const coupon = await this.couponRepository.findOne({ where: { code: code.toUpperCase() } });
    if (!coupon) throw new NotFoundException('Cupón no encontrado');
    if (!coupon.is_active) throw new BadRequestException('Cupón inactivo');
    if (coupon.end_date && coupon.end_date < new Date()) {
      throw new BadRequestException('Cupón expirado');
    }
    if (coupon.max_uses && coupon.used_count >= coupon.max_uses) {
      throw new BadRequestException('Cupón agotado');
    }
    return coupon;
  }

  async applyCoupon(code: string): Promise<{ discount: number; coupon: Coupon }> {
    const coupon = await this.validateCoupon(code);
    coupon.used_count += 1;
    await this.couponRepository.save(coupon);
    return {
      discount: Number(coupon.discount_amount) || 0,
      coupon,
    };
  }

  async findAllCoupons(): Promise<Coupon[]> {
    return this.couponRepository.find({ order: { created_at: 'DESC' } });
  }
}
