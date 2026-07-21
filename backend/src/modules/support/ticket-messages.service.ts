import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { TicketMessage } from './entities/ticket-message.entity';

@Injectable()
export class TicketMessagesService {
  constructor(
    @InjectRepository(TicketMessage)
    private messageRepository: Repository<TicketMessage>,
  ) {}

  async getMessagesByTicket(ticketId: string): Promise<TicketMessage[]> {
    return this.messageRepository.find({
      where: { ticket_id: ticketId },
      relations: ['sender'],
      order: { created_at: 'ASC' },
    });
  }

  async createMessage(data: {
    ticket_id: string;
    sender_id: string;
    message: string;
    attachments?: any[];
    is_internal?: boolean;
  }): Promise<TicketMessage> {
    const msg = this.messageRepository.create(data);
    return this.messageRepository.save(msg);
  }
}
