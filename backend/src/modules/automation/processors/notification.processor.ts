import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';

@Processor('notifications')
export class NotificationProcessor {
  private readonly logger = new Logger(NotificationProcessor.name);

  @Process('send-notification')
  async handleSendNotification(
    job: Job<{
      notificationId: string;
      userId: string;
      type: string;
      channel: string;
      title: string;
      message: string;
      data?: Record<string, unknown>;
    }>,
  ) {
    this.logger.log(`Processing notification ${job.id} for user ${job.data.userId}`);
    const { channel } = job.data;

    switch (channel) {
      case 'email':
        this.logger.log(`Sending email notification: ${job.data.title}`);
        break;
      case 'push':
        this.logger.log(`Sending push notification: ${job.data.title}`);
        break;
      case 'in_app':
        this.logger.log(`In-app notification stored: ${job.data.title}`);
        break;
      default:
        this.logger.log(`Notification ${channel} not implemented`);
    }

    return { success: true };
  }
}
