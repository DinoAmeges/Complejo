import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ScheduleModule } from '@nestjs/schedule';
import { TypeOrmModule } from '@nestjs/typeorm';

import { StreamingAccount } from '../streaming/entities/streaming-account.entity';
import { StreamingSubscription } from '../streaming/entities/streaming-subscription.entity';
import { Notification } from '../notifications/entities/notification.entity';

import { AccountDeliveryService } from './services/account-delivery.service';
import { ExpirationService } from './services/expiration.service';
import { RenewalService } from './services/renewal.service';
import { CleanupService } from './services/cleanup.service';

import { AccountDeliveryProcessor } from './processors/account-delivery.processor';
import { NotificationProcessor } from './processors/notification.processor';
import { RenewalProcessor } from './processors/renewal.processor';

import { AutomationController } from './automation.controller';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    TypeOrmModule.forFeature([StreamingAccount, StreamingSubscription, Notification]),
    BullModule.registerQueue(
      { name: 'account-delivery' },
      { name: 'notifications' },
      { name: 'renewals' },
      { name: 'cleanup' },
    ),
  ],
  controllers: [AutomationController],
  providers: [
    AccountDeliveryService,
    ExpirationService,
    RenewalService,
    CleanupService,
    AccountDeliveryProcessor,
    NotificationProcessor,
    RenewalProcessor,
  ],
  exports: [
    AccountDeliveryService,
    ExpirationService,
    RenewalService,
  ],
})
export class AutomationModule {}
