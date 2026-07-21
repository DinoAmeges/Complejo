import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface TelegramMessage {
  chat_id: string;
  text: string;
  parse_mode?: 'HTML' | 'Markdown' | 'MarkdownV2';
  reply_markup?: {
    inline_keyboard?: { text: string; url?: string; callback_data?: string }[][];
  };
}

@Injectable()
export class TelegramService {
  private readonly logger = new Logger(TelegramService.name);
  private botToken: string;
  private apiUrl: string;

  constructor(private configService: ConfigService) {
    this.botToken = this.configService.get('TELEGRAM_BOT_TOKEN', '');
    this.apiUrl = `https://api.telegram.org/bot${this.botToken}`;
  }

  /**
   * Envía mensaje a un chat de Telegram
   */
  async sendMessage(chatId: string, text: string, options?: {
    parseMode?: 'HTML' | 'Markdown' | 'MarkdownV2';
    replyMarkup?: TelegramMessage['reply_markup'];
  }): Promise<void> {
    if (!this.botToken) {
      this.logger.warn('Telegram bot token not configured');
      return;
    }

    try {
      const response = await fetch(`${this.apiUrl}/sendMessage`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: chatId,
          text,
          parse_mode: options?.parseMode || 'HTML',
          reply_markup: options?.replyMarkup,
        }),
      });

      const data = await response.json();

      if (!data.ok) {
        throw new Error(data.description || 'Telegram API error');
      }

      this.logger.log(`Telegram message sent to ${chatId}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to send Telegram message: ${message}`);
    }
  }

  /**
   * Envía notificación de venta
   */
  async sendSaleNotification(chatId: string, params: {
    service: string;
    client: string;
    amount: number;
  }): Promise<void> {
    const { service, client, amount } = params;

    const message = `
💰 <b>Nueva Venta</b>

┌─ <b>Servicio:</b> ${service}
├─ <b>Cliente:</b> ${client}
└─ <b>Monto:</b> $${amount}

📅 ${new Date().toLocaleString('es-ES')}
    `.trim();

    await this.sendMessage(chatId, message);
  }

  /**
   * Envía notificación de entrega
   */
  async sendDeliveryNotification(chatId: string, params: {
    service: string;
    client: string;
  }): Promise<void> {
    const { service, client } = params;

    const message = `
✅ <b>Cuenta Entregada</b>

┌─ <b>Servicio:</b> ${service}
└─ <b>Cliente:</b> ${client}

La cuenta ha sido entregada automáticamente.
    `.trim();

    await this.sendMessage(chatId, message);
  }

  /**
   * Envía recordatorio de renovación
   */
  async sendRenewalReminder(chatId: string, params: {
    service: string;
    client: string;
    daysLeft: number;
  }): Promise<void> {
    const { service, client, daysLeft } = params;

    const message = `
⚠️ <b>Recordatorio de Renovación</b>

┌─ <b>Servicio:</b> ${service}
├─ <b>Cliente:</b> ${client}
└─ <b>Días Restantes:</b> ${daysLeft}

Renueva antes de que venza tu suscripción.
    `.trim();

    await this.sendMessage(chatId, message);
  }

  /**
   * Envía alerta de cuenta por vencer
   */
  async sendExpirationAlert(chatId: string, params: {
    service: string;
    email: string;
    daysLeft: number;
  }): Promise<void> {
    const { service, email, daysLeft } = params;

    const message = `
🚨 <b>Cuenta por Vencer</b>

┌─ <b>Servicio:</b> ${service}
├─ <b>Email:</b> ${email}
└─ <b>Días Restantes:</b> ${daysLeft}

Acción requerida: Renovar o reemplazar cuenta.
    `.trim();

    await this.sendMessage(chatId, message);
  }

  /**
   * Envía reporte diario
   */
  async sendDailyReport(chatId: string, params: {
    totalSales: number;
    totalRevenue: number;
    newClients: number;
    expiringAccounts: number;
  }): Promise<void> {
    const { totalSales, totalRevenue, newClients, expiringAccounts } = params;

    const message = `
📊 <b>Reporte Diario</b>

┌─ <b>Ventas:</b> ${totalSales}
├─ <b>Ingresos:</b> $${totalRevenue}
├─ <b>Nuevos Clientes:</b> ${newClients}
└─ <b>Cuentas por Vencer:</b> ${expiringAccounts}

📅 ${new Date().toLocaleDateString('es-ES')}
    `.trim();

    await this.sendMessage(chatId, message);
  }

  /**
   * Obtiene información del bot
   */
  async getBotInfo(): Promise<any> {
    if (!this.botToken) {
      return null;
    }

    try {
      const response = await fetch(`${this.apiUrl}/getMe`);
      const data = await response.json();
      return data.ok ? data.result : null;
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to get bot info: ${message}`);
      return null;
    }
  }
}
