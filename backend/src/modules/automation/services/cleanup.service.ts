import { Injectable, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThanOrEqual } from 'typeorm';
import { Cron, CronExpression } from '@nestjs/schedule';

import { StreamingAccount } from '../../streaming/entities/streaming-account.entity';
import { Notification } from '../../notifications/entities/notification.entity';
import { account_status } from '../../../common/enums';

@Injectable()
export class CleanupService {
  private readonly logger = new Logger(CleanupService.name);

  constructor(
    @InjectRepository(StreamingAccount)
    private accountRepository: Repository<StreamingAccount>,
    @InjectRepository(Notification)
    private notificationRepository: Repository<Notification>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_3AM)
  async cleanupExpiredAccounts(): Promise<void> {
    this.logger.log('Cleaning up expired accounts...');

    const expired = await this.accountRepository.find({
      where: {
        status: account_status.EXPIRED,
        expires_at: LessThanOrEqual(new Date()),
      },
    });

    for (const account of expired) {
      account.status = account_status.MAINTENANCE;
      await this.accountRepository.save(account);
      this.logger.log(`Account ${account.id} moved to maintenance`);
    }
  }

  @Cron(CronExpression.EVERY_DAY_AT_4AM)
  async cleanupOldNotifications(): Promise<void> {
    this.logger.log('Cleaning up old notifications...');
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const result = await this.notificationRepository
      .createQueryBuilder()
      .delete()
      .where('created_at < :date', { date: thirtyDaysAgo })
      .execute();

    this.logger.log(`Deleted ${result.affected} old notifications`);
  }
}
