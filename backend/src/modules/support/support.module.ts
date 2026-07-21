import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Ticket } from './entities/ticket.entity';
import { TicketMessage } from './entities/ticket-message.entity';
import { SupportController } from './support.controller';
import { SupportService } from './support.service';
import { TicketMessagesController } from './ticket-messages.controller';
import { TicketMessagesService } from './ticket-messages.service';

@Module({
  imports: [TypeOrmModule.forFeature([Ticket, TicketMessage])],
  controllers: [SupportController, TicketMessagesController],
  providers: [SupportService, TicketMessagesService],
  exports: [SupportService, TicketMessagesService],
})
export class SupportModule {}
