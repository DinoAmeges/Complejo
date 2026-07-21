import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Ticket } from './entities/ticket.entity';
import { ticket_status } from '../../common/enums';

@Injectable()
export class SupportService {
  constructor(
    @InjectRepository(Ticket)
    private ticketRepository: Repository<Ticket>,
  ) {}

  private generateTicketNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `TKT-${timestamp}-${random}`;
  }

  async findAll(filters?: { status?: string; priority?: string; user_id?: string }) {
    const query = this.ticketRepository.createQueryBuilder('t');
    query.leftJoinAndSelect('t.user', 'user');
    query.leftJoinAndSelect('t.assignee', 'assignee');

    if (filters?.status) {
      query.andWhere('t.status = :status', { status: filters.status });
    }
    if (filters?.priority) {
      query.andWhere('t.priority = :priority', { priority: filters.priority });
    }
    if (filters?.user_id) {
      query.andWhere('t.user_id = :user_id', { user_id: filters.user_id });
    }

    query.orderBy('t.created_at', 'DESC');
    return query.getMany();
  }

  async findOne(id: string) {
    const ticket = await this.ticketRepository.findOne({
      where: { id },
      relations: ['user', 'assignee'],
    });
    if (!ticket) throw new NotFoundException('Ticket no encontrado');
    return ticket;
  }

  async create(data: Partial<Ticket>) {
    const ticket = this.ticketRepository.create({
      ...data,
      ticket_number: this.generateTicketNumber(),
    });
    return this.ticketRepository.save(ticket);
  }

  async update(id: string, data: Partial<Ticket>) {
    const ticket = await this.findOne(id);
    if (data.status === ticket_status.RESOLVED && !ticket.resolved_at) {
      (ticket as any).resolved_at = new Date();
    }
    if (data.status === ticket_status.CLOSED && !ticket.closed_at) {
      (ticket as any).closed_at = new Date();
    }
    Object.assign(ticket, data);
    return this.ticketRepository.save(ticket);
  }

  async remove(id: string) {
    const ticket = await this.findOne(id);
    await this.ticketRepository.remove(ticket);
    return { message: 'Ticket eliminado' };
  }
}
