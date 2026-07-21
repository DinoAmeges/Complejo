import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DiscordService } from './discord/discord.service';
import { TelegramService } from './telegram/telegram.service';
import { EmailService } from './email/email.service';
import { MercadoPagoService } from './mercadopago/mercadopago.service';
import { StripeService } from './stripe/stripe.service';
import { InvoiceService } from './invoice/invoice.service';

@Module({
  imports: [ConfigModule],
  providers: [
    DiscordService,
    TelegramService,
    EmailService,
    MercadoPagoService,
    StripeService,
    InvoiceService,
  ],
  exports: [
    DiscordService,
    TelegramService,
    EmailService,
    MercadoPagoService,
    StripeService,
    InvoiceService,
  ],
})
export class IntegrationsModule {}
