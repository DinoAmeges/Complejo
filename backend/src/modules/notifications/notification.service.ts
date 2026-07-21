import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Notification } from '../notifications/entities/notification.entity';
import {
  notification_type,
  notification_channel,
} from '../../common/enums';

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectQueue('notifications')
    private notificationsQueue: Queue,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  /**
   * Envía una notificación al usuario
   */
  async send(params: {
    userId: string;
    type: notification_type;
    channel: notification_channel;
    title: string;
    message: string;
    data?: Record<string, any>;
  }): Promise<void> {
    const { userId, type, channel, title, message, data } = params;

    // Save to database
    const notification = this.notificationRepository.create({
      user_id: userId,
      type,
      channel,
      title,
      message,
      data,
      sent_at: new Date(),
    });

    await this.notificationRepository.save(notification);

    // Add to queue for delivery
    await this.notificationsQueue.add('send-notification', {
      notificationId: notification.id,
      userId,
      type,
      channel,
      title,
      message,
      data,
    });

    this.logger.log(`Notification queued for user ${userId}: ${title}`);
  }

  /**
   * Envía notificación de entrega de cuenta
   */
  async sendDeliveryNotification(params: {
    userId: string;
    serviceName: string;
    email: string;
    password: string;
    profileName: string;
    endDate: Date;
  }): Promise<void> {
    const { userId, serviceName, email, password, profileName, endDate } = params;

    await this.send({
      userId,
      type: notification_type.SUCCESS,
      channel: notification_channel.EMAIL,
      title: `¡Tu cuenta de ${serviceName} está lista!`,
      message: `Tu cuenta ha sido activada. Puedes acceder con las credenciales proporcionadas.`,
      data: { serviceName, email, password, profileName, endDate },
    });

    // Also send in-app notification
    await this.send({
      userId,
      type: notification_type.SUCCESS,
      channel: notification_channel.IN_APP,
      title: `Cuenta ${serviceName} entregada`,
      message: `Tu suscripción a ${serviceName} está activa hasta ${endDate.toLocaleDateString()}.`,
      data: { serviceName },
    });
  }

  /**
   * Envía recordatorio de renovación
   */
  async sendRenewalReminder(params: {
    userId: string;
    serviceName: string;
    daysLeft: number;
    endDate: Date;
  }): Promise<void> {
    const { userId, serviceName, daysLeft, endDate } = params;

    await this.send({
      userId,
      type: notification_type.WARNING,
      channel: notification_channel.EMAIL,
      title: `Tu suscripción a ${serviceName} vence en ${daysLeft} días`,
      message: `Renueva ahora para no perder el acceso a tu servicio.`,
      data: { serviceName, daysLeft, endDate },
    });

    await this.send({
      userId,
      type: notification_type.WARNING,
      channel: notification_channel.IN_APP,
      title: `${serviceName} vence pronto`,
      message: `Quedan ${daysLeft} días para que venza tu suscripción.`,
      data: { serviceName, daysLeft },
    });
  }

  /**
   * Envía notificación de expiración
   */
  async sendExpirationNotification(params: {
    userId: string;
    serviceName: string;
  }): Promise<void> {
    const { userId, serviceName } = params;

    await this.send({
      userId,
      type: notification_type.ERROR,
      channel: notification_channel.EMAIL,
      title: `Tu suscripción a ${serviceName} ha expirado`,
      message: `Renueva ahora para recuperar el acceso.`,
      data: { serviceName },
    });

    await this.send({
      userId,
      type: notification_type.ERROR,
      channel: notification_channel.IN_APP,
      title: `${serviceName} expirado`,
      message: `Tu suscripción ha expirado. Renueva para continuar.`,
      data: { serviceName },
    });
  }

  /**
   * Obtiene notificaciones de un usuario
   */
  async getUserNotifications(
    userId: string,
    options: { limit?: number; offset?: number; unreadOnly?: boolean } = {},
  ): Promise<{ notifications: Notification[]; total: number }> {
    const { limit = 20, offset = 0, unreadOnly = false } = options;

    const query = this.notificationRepository.createQueryBuilder('n');
    query.where('n.user_id = :userId', { userId });

    if (unreadOnly) {
      query.andWhere('n.is_read = false');
    }

    query.orderBy('n.created_at', 'DESC');
    query.skip(offset);
    query.limit(limit);

    const [notifications, total] = await query.getManyAndCount();

    return { notifications, total };
  }

  /**
   * Marca notificaciones como leídas
   */
  async markAsRead(userId: string, notificationIds?: string[]): Promise<void> {
    const query = this.notificationRepository.createQueryBuilder('n');
    query.where('n.user_id = :userId', { userId });

    if (notificationIds?.length) {
      query.andWhere('n.id IN (:...ids)', { ids: notificationIds });
    } else {
      query.andWhere('n.is_read = false');
    }

    await query.update({ is_read: true, read_at: new Date() }).execute();
  }
}
