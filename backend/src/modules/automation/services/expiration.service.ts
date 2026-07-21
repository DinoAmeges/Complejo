import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { StreamingAccount } from '../../streaming/entities/streaming-account.entity';
import { StreamingSubscription } from '../../streaming/entities/streaming-subscription.entity';
import { account_status, subscription_status } from '../../../common/enums';

@Injectable()
export class ExpirationService {
  private readonly logger = new Logger(ExpirationService.name);

  constructor(
    @InjectRepository(StreamingAccount)
    private accountRepository: Repository<StreamingAccount>,
    @InjectRepository(StreamingSubscription)
    private subscriptionRepository: Repository<StreamingSubscription>,
  ) {}

  @Cron(CronExpression.EVERY_HOUR)
  async checkExpiredSubscriptions(): Promise<void> {
    this.logger.log('Checking for expired subscriptions...');

    const expired = await this.subscriptionRepository.find({
      where: {
        status: subscription_status.ACTIVE,
        end_date: LessThanOrEqual(new Date()),
      },
    });

    for (const sub of expired) {
      sub.status = subscription_status.EXPIRED;
      await this.subscriptionRepository.save(sub);

      if (sub.account_id) {
        const account = await this.accountRepository.findOne({
          where: { id: sub.account_id },
        });
        if (account) {
          account.status = account_status.AVAILABLE;
          account.profile_name = null;
          account.profile_pin = null;
          await this.accountRepository.save(account);
        }
      }

      this.logger.log(`Subscription ${sub.id} expired and account released`);
    }
  }

  async getExpiringSubscriptions(days: number = 3): Promise<StreamingSubscription[]> {
    const target = new Date();
    target.setDate(target.getDate() + days);

    return this.subscriptionRepository.find({
      where: {
        status: subscription_status.ACTIVE,
        end_date: LessThanOrEqual(target),
      },
      relations: ['user', 'service'],
    });
  }
}
