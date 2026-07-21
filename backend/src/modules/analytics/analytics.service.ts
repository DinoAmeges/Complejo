import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Order } from '../orders/entities/order.entity';
import { Product } from '../products/entities/product.entity';
import { Notification } from '../notifications/entities/notification.entity';
import { Ticket } from '../support/entities/ticket.entity';
import { Invoice } from '../billing/entities/invoice.entity';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
    @InjectRepository(Notification) private notifRepo: Repository<Notification>,
    @InjectRepository(Ticket) private ticketRepo: Repository<Ticket>,
    @InjectRepository(Invoice) private invoiceRepo: Repository<Invoice>,
  ) {}

  async getDashboardStats() {
    const totalUsers = await this.userRepo.count();
    const totalOrders = await this.orderRepo.count();
    const totalProducts = await this.productRepo.count();
    const totalTickets = await this.ticketRepo.count();
    const openTickets = await this.ticketRepo.count({ where: { status: 'open' as any } });

    const recentOrders = await this.orderRepo.find({
      order: { created_at: 'DESC' },
      take: 10,
      relations: ['user'],
    });

    const recentUsers = await this.userRepo.find({
      order: { created_at: 'DESC' },
      take: 10,
      select: ['id', 'email', 'first_name', 'last_name', 'role', 'created_at'],
    });

    return {
      totalUsers,
      totalOrders,
      totalProducts,
      totalTickets,
      openTickets,
      recentOrders,
      recentUsers,
    };
  }

  async getRevenueStats() {
    const invoices = await this.invoiceRepo.find({ where: { status: 'paid' as any } });
    const totalRevenue = invoices.reduce((sum, inv) => sum + Number(inv.total), 0);
    const totalInvoices = invoices.length;
    const avgInvoice = totalInvoices > 0 ? totalRevenue / totalInvoices : 0;

    return {
      totalRevenue,
      totalInvoices,
      avgInvoice,
    };
  }

  async getUserStats() {
    const total = await this.userRepo.count();
    const byRole = await this.userRepo
      .createQueryBuilder('u')
      .select('u.role', 'role')
      .addSelect('COUNT(*)', 'count')
      .groupBy('u.role')
      .getRawMany();

    return { total, byRole };
  }
}
