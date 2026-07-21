import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

export interface EmailOptions {
  to: string;
  subject: string;
  html: string;
  text?: string;
}

@Injectable()
export class EmailService {
  private readonly logger = new Logger(EmailService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      host: this.configService.get('SMTP_HOST', 'smtp.gmail.com'),
      port: this.configService.get('SMTP_PORT', 587),
      secure: false,
      auth: {
        user: this.configService.get('SMTP_USER'),
        pass: this.configService.get('SMTP_PASSWORD'),
      },
    });
  }

  /**
   * Envía un email
   */
  async sendEmail(options: EmailOptions): Promise<void> {
    const { to, subject, html, text } = options;

    try {
      await this.transporter.sendMail({
        from: `"Complejo Alfa" <${this.configService.get('SMTP_USER')}>`,
        to,
        subject,
        html,
        text,
      });

      this.logger.log(`Email sent to ${to}: ${subject}`);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`Failed to send email: ${message}`);
      throw error;
    }
  }

  /**
   * Envía email de bienvenida
   */
  async sendWelcomeEmail(params: {
    to: string;
    name: string;
  }): Promise<void> {
    const { to, name } = params;

    await this.sendEmail({
      to,
      subject: '¡Bienvenido a Complejo Alfa!',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #3b82f6, #8b5cf6); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; }
            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>¡Bienvenido a Complejo Alfa!</h1>
            </div>
            <div class="content">
              <p>Hola ${name},</p>
              <p>¡Gracias por registrarte en Complejo Alfa! Estamos encantados de tenerte como parte de nuestra comunidad.</p>
              <p>Con tu cuenta podrás acceder a todos nuestros servicios premium:</p>
              <ul>
                <li>🎬 Cuentas de Streaming</li>
                <li>📚 Academia Digital</li>
                <li>🖥️ Hosting Premium</li>
                <li>Y mucho más...</li>
              </ul>
              <p style="text-align: center; margin-top: 30px;">
                <a href="${this.configService.get('APP_URL')}" class="button">Explorar Servicios</a>
              </p>
              <p>Si tienes alguna pregunta, no dudes en contactarnos.</p>
              <p>¡Saludos!<br><strong>Equipo Complejo Alfa</strong></p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Complejo Alfa. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  }

  /**
   * Envía email de entrega de cuenta
   */
  async sendAccountDeliveryEmail(params: {
    to: string;
    name: string;
    serviceName: string;
    email: string;
    password: string;
    profileName: string;
    endDate: Date;
  }): Promise<void> {
    const { to, name, serviceName, email, password, profileName, endDate } = params;

    await this.sendEmail({
      to,
      subject: `¡Tu cuenta de ${serviceName} está lista!`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #22c55e, #16a34a); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .credentials { background: white; border: 1px solid #e5e7eb; border-radius: 8px; padding: 20px; margin: 20px 0; }
            .credential-row { display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #e5e7eb; }
            .credential-row:last-child { border-bottom: none; }
            .label { font-weight: bold; color: #6b7280; }
            .value { color: #111827; font-family: monospace; }
            .warning { background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 15px; margin: 20px 0; }
            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>✅ ¡Cuenta Entregada!</h1>
            </div>
            <div class="content">
              <p>Hola ${name},</p>
              <p>Tu suscripción a <strong>${serviceName}</strong> ha sido activada exitosamente.</p>
              
              <div class="credentials">
                <h3>Credenciales de Acceso</h3>
                <div class="credential-row">
                  <span class="label">Servicio:</span>
                  <span class="value">${serviceName}</span>
                </div>
                <div class="credential-row">
                  <span class="label">Email:</span>
                  <span class="value">${email}</span>
                </div>
                <div class="credential-row">
                  <span class="label">Contraseña:</span>
                  <span class="value">${password}</span>
                </div>
                <div class="credential-row">
                  <span class="label">Perfil:</span>
                  <span class="value">${profileName}</span>
                </div>
                <div class="credential-row">
                  <span class="label">Vence:</span>
                  <span class="value">${endDate.toLocaleDateString('es-ES')}</span>
                </div>
              </div>

              <div class="warning">
                <strong>⚠️ Importante:</strong>
                <ul>
                  <li>No compartas estas credenciales con nadie.</li>
                  <li>Cambia la contraseña si es posible.</li>
                  <li>Guarda esta información en un lugar seguro.</li>
                </ul>
              </div>

              <p>Si tienes algún problema, contacta a nuestro soporte.</p>
              <p>¡Disfruta tu servicio!<br><strong>Equipo Complejo Alfa</strong></p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Complejo Alfa. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  }

  /**
   * Envía email de recordatorio de renovación
   */
  async sendRenewalReminderEmail(params: {
    to: string;
    name: string;
    serviceName: string;
    daysLeft: number;
    endDate: Date;
  }): Promise<void> {
    const { to, name, serviceName, daysLeft, endDate } = params;

    await this.sendEmail({
      to,
      subject: `Tu suscripción a ${serviceName} vence en ${daysLeft} días`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9fafb; padding: 30px; border-radius: 0 0 10px 10px; }
            .button { background: #3b82f6; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; }
            .footer { text-align: center; margin-top: 20px; color: #6b7280; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>⚠️ Renovación Pendiente</h1>
            </div>
            <div class="content">
              <p>Hola ${name},</p>
              <p>Tu suscripción a <strong>${serviceName}</strong> vence en <strong>${daysLeft} días</strong>.</p>
              <p>Fecha de vencimiento: <strong>${endDate.toLocaleDateString('es-ES')}</strong></p>
              <p>Renueva ahora para no perder el acceso a tu servicio.</p>
              <p style="text-align: center; margin-top: 30px;">
                <a href="${this.configService.get('APP_URL')}/cliente/streaming" class="button">Renovar Ahora</a>
              </p>
              <p>Si no renuevas, tu cuenta será desactivada automáticamente.</p>
              <p>¡Saludos!<br><strong>Equipo Complejo Alfa</strong></p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Complejo Alfa. Todos los derechos reservados.</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });
  }
}
