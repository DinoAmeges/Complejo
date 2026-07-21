import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { StreamingSubscription } from '../../streaming/entities/streaming-subscription.entity';
import { subscription_status } from '../../../common/enums';

@Injectable()
export class RenewalService {
  private readonly logger = new Logger(RenewalService.name);

  constructor(
    @InjectQueue('renewals')
    private renewalsQueue: Queue,
    @InjectRepository(StreamingSubscription)
    private subscriptionRepository: Repository<StreamingSubscription>,
  ) {}

  /**
   * Envía recordatorios de renovación antes de que venza la suscripción
   * Se ejecuta todos los días a las 9:00 AM
   */
  @Cron('0 9 * * *')
  async sendRenewalReminders(): Promise<void> {
    this.logger.log('Sending renewal reminders...');

    const reminderDays = [3, 7, 14]; // Days before expiry to send reminders

    for (const days of reminderDays) {
      const targetDate = new Date();
      targetDate.setDate(targetDate.getDate() + days);

      const subscriptions = await this.subscriptionRepository.find({
        where: {
          status: subscription_status.ACTIVE,
          end_date: Between(new Date(), targetDate),
        },
        relations: ['user', 'service'],
      });

      for (const subscription of subscriptions) {
        const daysLeft = Math.ceil(
          (subscription.end_date.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
        );

        await this.renewalsQueue.add('send-reminder', {
          subscriptionId: subscription.id,
          userId: subscription.user_id,
          serviceName: subscription.service.name,
          daysLeft,
          endDate: subscription.end_date,
        });

        this.logger.log(
          `Reminder scheduled for subscription ${subscription.id} (${daysLeft} days left)`,
        );
      }
    }
  }

  /**
   * Renueva una suscripción
   */
  async renewSubscription(subscriptionId: string): Promise<void> {
    this.logger.log(`Processing renewal for subscription: ${subscriptionId}`);

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: subscriptionId },
      relations: ['service', 'account'],
    });

    if (!subscription) {
      this.logger.error(`Subscription not found: ${subscriptionId}`);
      return;
    }

    // Extend end date
    const newEndDate = new Date(subscription.end_date);
    newEndDate.setDate(newEndDate.getDate() + subscription.service.duration_days);

    subscription.end_date = newEndDate;
    subscription.status = subscription_status.ACTIVE;
    subscription.renewal_count += 1;
    subscription.auto_renew = true;

    await this.subscriptionRepository.save(subscription);

    // Send renewal confirmation
    await this.renewalsQueue.add('send-confirmation', {
      subscriptionId: subscription.id,
      userId: subscription.user_id,
      serviceName: subscription.service.name,
      newEndDate,
    });

    this.logger.log(`Subscription ${subscriptionId} renewed successfully`);
  }

  /**
   * Obtiene suscripciones que vencen pronto
   */
  async getExpiringSoon(days: number = 7): Promise<StreamingSubscription[]> {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + days);

    return this.subscriptionRepository.find({
      where: {
        status: subscription_status.ACTIVE,
        end_date: Between(new Date(), targetDate),
      },
      relations: ['user', 'service'],
    });
  }
}
