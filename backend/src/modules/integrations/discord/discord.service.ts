import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface DiscordMessage {
  content?: string;
  embeds?: DiscordEmbed[];
}

export interface DiscordEmbed {
  title?: string;
  description?: string;
  color?: number;
  fields?: { name: string; value: string; inline?: boolean }[];
  footer?: { text: string };
  timestamp?: string;
}

@Injectable()
export class DiscordService {
  private readonly logger = new Logger(DiscordService.name);
  private botToken: string;
  private webhookUrl: string;

  constructor(private configService: ConfigService) {
    this.botToken = this.configService.get('DISCORD_BOT_TOKEN', '');
    this.webhookUrl = this.configService.get('DISCORD_WEBHOOK_URL', '');
  }

  /**
   * Envía mensaje a un canal de Discord via webhook
   */
  async sendWebhook(message: DiscordMessage): Promise<void> {
    if (!this.webhookUrl) {
      this.logger.warn('Discord webhook URL not configured');
      return;
    }

    try {
      const response = await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(message),
      });

      if (!response.ok) {
        throw new Error(`Discord API error: ${response.status}`);
      }

      this.logger.log('Discord webhook message sent');
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to send Discord webhook: ${message}`);
    }
  }

  /**
   * Envía notificación de nueva venta
   */
  async sendSaleNotification(params: {
    service: string;
    client: string;
    amount: number;
  }): Promise<void> {
    const { service, client, amount } = params;

    await this.sendWebhook({
      embeds: [
        {
          title: '💰 Nueva Venta',
          description: `Venta realizada exitosamente`,
          color: 0x22c55e, // Green
          fields: [
            { name: 'Servicio', value: service, inline: true },
            { name: 'Cliente', value: client, inline: true },
            { name: 'Monto', value: `$${amount}`, inline: true },
          ],
          timestamp: new Date().toISOString(),
        },
      ],
    });
  }

  /**
   * Envía notificación de cuenta entregada
   */
  async sendDeliveryNotification(params: {
    service: string;
    client: string;
  }): Promise<void> {
    const { service, client } = params;

    await this.sendWebhook({
      embeds: [
        {
          title: '✅ Cuenta Entregada',
          description: `Cuenta entregada automáticamente`,
          color: 0x3b82f6, // Blue
          fields: [
            { name: 'Servicio', value: service, inline: true },
            { name: 'Cliente', value: client, inline: true },
          ],
          timestamp: new Date().toISOString(),
        },
      ],
    });
  }

  /**
   * Envía notificación de cuenta por vencer
   */
  async sendExpirationWarning(params: {
    service: string;
    email: string;
    daysLeft: number;
  }): Promise<void> {
    const { service, email, daysLeft } = params;

    await this.sendWebhook({
      embeds: [
        {
          title: '⚠️ Cuenta por Vencer',
          description: `Una cuenta está por vencer pronto`,
          color: 0xf59e0b, // Orange
          fields: [
            { name: 'Servicio', value: service, inline: true },
            { name: 'Email', value: email, inline: true },
            { name: 'Días Restantes', value: `${daysLeft}`, inline: true },
          ],
          timestamp: new Date().toISOString(),
        },
      ],
    });
  }

  /**
   * Envía mensaje a un canal específico
   */
  async sendToChannel(channelId: string, message: DiscordMessage): Promise<void> {
    if (!this.botToken) {
      this.logger.warn('Discord bot token not configured');
      return;
    }

    try {
      const response = await fetch(
        `https://discord.com/api/v10/channels/${channelId}/messages`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bot ${this.botToken}`,
          },
          body: JSON.stringify(message),
        },
      );

      if (!response.ok) {
        throw new Error(`Discord API error: ${response.status}`);
      }

      this.logger.log(`Discord message sent to channel ${channelId}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to send Discord message: ${message}`);
    }
  }
}
