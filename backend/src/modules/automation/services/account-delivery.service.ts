import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { StreamingAccount } from '../../streaming/entities/streaming-account.entity';
import { StreamingSubscription } from '../../streaming/entities/streaming-subscription.entity';
import { account_status, subscription_status } from '../../../common/enums';

@Injectable()
export class AccountDeliveryService {
  private readonly logger = new Logger(AccountDeliveryService.name);

  constructor(
    @InjectQueue('account-delivery')
    private accountDeliveryQueue: Queue,
    @InjectRepository(StreamingAccount)
    private accountRepository: Repository<StreamingAccount>,
    @InjectRepository(StreamingSubscription)
    private subscriptionRepository: Repository<StreamingSubscription>,
  ) {}

  /**
   * Busca una cuenta disponible y la reserva para el cliente
   */
  async deliverAccount(subscriptionId: string): Promise<void> {
    this.logger.log(`Processing delivery for subscription: ${subscriptionId}`);

    const subscription = await this.subscriptionRepository.findOne({
      where: { id: subscriptionId },
      relations: ['service', 'user'],
    });

    if (!subscription) {
      this.logger.error(`Subscription not found: ${subscriptionId}`);
      return;
    }

    // Find available account for this service
    const availableAccount = await this.accountRepository.findOne({
      where: {
        service_id: subscription.service_id,
        status: account_status.AVAILABLE,
        expires_at: LessThanOrEqual(new Date()), // Account must not be expired
      },
      order: { created_at: 'ASC' }, // Oldest first
    });

    if (!availableAccount) {
      this.logger.warn(`No available account for service: ${subscription.service_id}`);
      // Add to queue for retry
      await this.accountDeliveryQueue.add(
        'retry-delivery',
        { subscriptionId },
        { delay: 60000, attempts: 3 }, // Retry after 1 minute
      );
      return;
    }

    // Reserve the account
    availableAccount.status = account_status.RESERVED;
    await this.accountRepository.save(availableAccount);

    // Update subscription
    subscription.account_id = availableAccount.id;
    subscription.status = subscription_status.ACTIVE;
    subscription.start_date = new Date();
    subscription.end_date = new Date(
      Date.now() + subscription.service.duration_days * 24 * 60 * 60 * 1000,
    );
    subscription.original_end_date = subscription.end_date;
    await this.subscriptionRepository.save(subscription);

    // Send delivery notification
    await this.accountDeliveryQueue.add('send-delivery', {
      subscriptionId,
      accountId: availableAccount.id,
      userId: subscription.user_id,
    });

    this.logger.log(
      `Account ${availableAccount.id} delivered to subscription ${subscriptionId}`,
    );
  }

  /**
   * Libera cuentas que han expirado
   */
  @Cron(CronExpression.EVERY_HOUR)
  async releaseExpiredAccounts(): Promise<void> {
    this.logger.log('Checking for expired accounts...');

    const expiredAccounts = await this.accountRepository.find({
      where: {
        status: account_status.ACTIVE,
        expires_at: LessThanOrEqual(new Date()),
      },
    });

    for (const account of expiredAccounts) {
      account.status = account_status.EXPIRED;
      await this.accountRepository.save(account);

      this.logger.log(`Account ${account.id} marked as expired`);
    }

    // Release expired subscriptions
    const expiredSubscriptions = await this.subscriptionRepository.find({
      where: {
        status: subscription_status.ACTIVE,
        end_date: LessThanOrEqual(new Date()),
      },
    });

    for (const subscription of expiredSubscriptions) {
      subscription.status = subscription_status.EXPIRED;
      await this.subscriptionRepository.save(subscription);

      // Release the associated account
      if (subscription.account_id) {
        const account = await this.accountRepository.findOne({
          where: { id: subscription.account_id },
        });

        if (account) {
          account.status = account_status.AVAILABLE;
          account.profile_name = null;
          account.profile_pin = null;
          await this.accountRepository.save(account);
        }
      }

      this.logger.log(`Subscription ${subscription.id} marked as expired`);
    }
  }

  /**
   * Obtiene estadísticas de cuentas
   */
  async getAccountStats() {
    const total = await this.accountRepository.count();
    const available = await this.accountRepository.count({
      where: { status: account_status.AVAILABLE },
    });
    const active = await this.accountRepository.count({
      where: { status: account_status.ACTIVE },
    });
    const reserved = await this.accountRepository.count({
      where: { status: account_status.RESERVED },
    });
    const expired = await this.accountRepository.count({
      where: { status: account_status.EXPIRED },
    });

    return { total, available, active, reserved, expired };
  }
}
