import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { AccountDeliveryService } from '../services/account-delivery.service';

@Processor('account-delivery')
export class AccountDeliveryProcessor {
  private readonly logger = new Logger(AccountDeliveryProcessor.name);

  constructor(private accountDeliveryService: AccountDeliveryService) {}

  @Process('deliver-account')
  async handleDelivery(job: Job<{ subscriptionId: string }>) {
    this.logger.log(`Processing delivery job ${job.id}`);
    await this.accountDeliveryService.deliverAccount(job.data.subscriptionId);
    return { success: true };
  }

  @Process('retry-delivery')
  async handleRetry(job: Job<{ subscriptionId: string }>) {
    this.logger.log(`Retrying delivery for subscription ${job.data.subscriptionId}`);
    await this.accountDeliveryService.deliverAccount(job.data.subscriptionId);
    return { success: true };
  }
}
