import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { RenewalService } from '../services/renewal.service';

@Processor('renewals')
export class RenewalProcessor {
  private readonly logger = new Logger(RenewalProcessor.name);

  constructor(private renewalService: RenewalService) {}

  @Process('send-reminder')
  async handleReminder(
    job: Job<{
      subscriptionId: string;
      userId: string;
      serviceName: string;
      daysLeft: number;
      endDate: Date;
    }>,
  ) {
    this.logger.log(
      `Sending renewal reminder for subscription ${job.data.subscriptionId} (${job.data.daysLeft} days left)`,
    );
    return { success: true };
  }

  @Process('renew-subscription')
  async handleRenewal(job: Job<{ subscriptionId: string }>) {
    this.logger.log(`Processing renewal for subscription ${job.data.subscriptionId}`);
    await this.renewalService.renewSubscription(job.data.subscriptionId);
    return { success: true };
  }

  @Process('send-confirmation')
  async handleConfirmation(
    job: Job<{
      subscriptionId: string;
      userId: string;
      serviceName: string;
      newEndDate: Date;
    }>,
  ) {
    this.logger.log(`Sending renewal confirmation for subscription ${job.data.subscriptionId}`);
    return { success: true };
  }
}
