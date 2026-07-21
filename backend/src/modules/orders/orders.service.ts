import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { CreateOrderDto } from './dto/create-order.dto';
import { payment_status } from '../../common/enums';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private orderItemRepository: Repository<OrderItem>,
  ) {}

  async create(dto: CreateOrderDto): Promise<Order> {
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;

    const order = this.orderRepository.create({
      order_number: orderNumber,
      user_id: dto.user_id,
      subtotal: dto.subtotal,
      tax: dto.tax || 0,
      discount: dto.discount || 0,
      total: dto.total,
      currency: dto.currency || 'USD',
      store_id: dto.store_id,
      notes: dto.notes,
      shipping_address: dto.shipping_address,
    });

    const savedOrder = await this.orderRepository.save(order);

    const items = dto.items.map((item) =>
      this.orderItemRepository.create({
        ...item,
        order_id: savedOrder.id,
      }),
    );
    await this.orderItemRepository.save(items);

    return this.findOne(savedOrder.id);
  }

  async findAll(): Promise<Order[]> {
    return this.orderRepository.find({
      relations: ['user', 'items'],
      order: { created_at: 'DESC' },
    });
  }

  async findOne(id: string): Promise<Order> {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: ['user', 'items'],
    });
    if (!order) throw new NotFoundException('Orden no encontrada');
    return order;
  }

  async findByUser(userId: string): Promise<Order[]> {
    return this.orderRepository.find({
      where: { user_id: userId },
      relations: ['items'],
      order: { created_at: 'DESC' },
    });
  }

  async updateStatus(id: string, status: payment_status): Promise<Order> {
    const order = await this.findOne(id);

    if (status === payment_status.COMPLETED) {
      order.completed_at = new Date();
    } else if (status === payment_status.CANCELLED) {
      order.cancelled_at = new Date();
    } else if (status === payment_status.REFUNDED) {
      if (order.status !== payment_status.COMPLETED) {
        throw new BadRequestException('Solo se pueden reembolsar órdenes completadas');
      }
    }

    order.status = status;
    return this.orderRepository.save(order);
  }

  async cancel(id: string): Promise<Order> {
    return this.updateStatus(id, payment_status.CANCELLED);
  }
}
