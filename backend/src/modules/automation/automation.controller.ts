import { Controller, Get, Post, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AccountDeliveryService } from './services/account-delivery.service';
import { RenewalService } from './services/renewal.service';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('automation')
@ApiBearerAuth()
@Controller('automation')
export class AutomationController {
  constructor(
    private accountDeliveryService: AccountDeliveryService,
    private renewalService: RenewalService,
  ) {}

  @Post('deliver/:subscriptionId')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Trigger account delivery for a subscription' })
  async deliverAccount(@Param('subscriptionId') subscriptionId: string) {
    await this.accountDeliveryService.deliverAccount(subscriptionId);
    return { message: 'Delivery triggered' };
  }

  @Post('renew/:subscriptionId')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Trigger renewal for a subscription' })
  async renewSubscription(@Param('subscriptionId') subscriptionId: string) {
    await this.renewalService.renewSubscription(subscriptionId);
    return { message: 'Renewal triggered' };
  }

  @Get('stats/accounts')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Get account statistics' })
  async getAccountStats() {
    return this.accountDeliveryService.getAccountStats();
  }

  @Get('expiring/:days')
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Get subscriptions expiring in N days' })
  async getExpiringSoon(@Param('days') days: number) {
    return this.renewalService.getExpiringSoon(days);
  }
}
