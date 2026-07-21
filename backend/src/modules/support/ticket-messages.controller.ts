import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Req,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TicketMessagesService } from './ticket-messages.service';

@ApiTags('support')
@ApiBearerAuth()
@Controller('support/tickets')
export class TicketMessagesController {
  constructor(private readonly messagesService: TicketMessagesService) {}

  @Get(':id/messages')
  @ApiOperation({ summary: 'Obtener mensajes de un ticket' })
  async getMessages(@Param('id', ParseUUIDPipe) ticketId: string) {
    return this.messagesService.getMessagesByTicket(ticketId);
  }

  @Post(':id/messages')
  @ApiOperation({ summary: 'Enviar mensaje en un ticket' })
  async sendMessage(
    @Param('id', ParseUUIDPipe) ticketId: string,
    @Body() body: { message: string; is_internal?: boolean },
    @Req() req: any,
  ) {
    const userId = req.user?.sub || req.user?.id;
    return this.messagesService.createMessage({
      ticket_id: ticketId,
      sender_id: userId,
      message: body.message,
      is_internal: body.is_internal || false,
    });
  }
}
