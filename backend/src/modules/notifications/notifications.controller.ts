import {
  Controller,
  Get,
  Post,
  Param,
  Body,
  Query,
  Req,
  ParseUUIDPipe,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationService } from './notification.service';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationService: NotificationService) {}

  @Get()
  @ApiOperation({ summary: 'Obtener notificaciones del usuario' })
  async getMyNotifications(
    @Req() req: any,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @Query('unreadOnly') unreadOnly?: boolean,
  ) {
    const userId = req.user?.sub || req.user?.id;
    return this.notificationService.getUserNotifications(userId, {
      limit: limit ? Number(limit) : 20,
      offset: offset ? Number(offset) : 0,
      unreadOnly: unreadOnly === true || unreadOnly === 'true' as any,
    });
  }

  @Post('read')
  @ApiOperation({ summary: 'Marcar notificaciones como leídas' })
  async markAsRead(
    @Req() req: any,
    @Body() body: { notificationIds?: string[] },
  ) {
    const userId = req.user?.sub || req.user?.id;
    await this.notificationService.markAsRead(userId, body.notificationIds);
    return { message: 'Notificaciones marcadas como leídas' };
  }

  @Post('read-all')
  @ApiOperation({ summary: 'Marcar todas las notificaciones como leídas' })
  async markAllAsRead(@Req() req: any) {
    const userId = req.user?.sub || req.user?.id;
    await this.notificationService.markAsRead(userId);
    return { message: 'Todas las notificaciones marcadas como leídas' };
  }
}
