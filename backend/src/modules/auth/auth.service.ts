import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  BadRequestException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThan } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import * as crypto from 'crypto';
import { v4 as uuidv4 } from 'uuid';
import { User } from '../users/user.entity';
import { AuthSession } from './entities/auth-session.entity';
import { AuthActivity } from './entities/auth-activity.entity';
import { EmailService } from '../integrations/email/email.service';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';

@Injectable()
export class AuthService {
  private readonly OTP_EXPIRY_MINUTES = 5;
  private readonly RESET_TOKEN_EXPIRY_HOURS = 1;
  private readonly EMAIL_VERIFY_EXPIRY_HOURS = 24;

  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    @InjectRepository(AuthSession)
    private sessionRepository: Repository<AuthSession>,
    @InjectRepository(AuthActivity)
    private activityRepository: Repository<AuthActivity>,
    private jwtService: JwtService,
    private configService: ConfigService,
    private emailService: EmailService,
  ) {}

  // ─── Login ───────────────────────────────────────────────
  async login(email: string, password: string, ip?: string, userAgent?: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Cuenta desactivada');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Credenciales inválidas');
    }

    if (user.two_factor_enabled) {
      const tempToken = this.jwtService.sign(
        { sub: user.id, type: '2fa_pending' },
        { expiresIn: '5m' },
      );
      return { requires2FA: true, tempToken };
    }

    await this.updateLastLogin(user);
    await this.createSession(user.id, ip, userAgent);
    await this.logActivity(user.id, 'login', ip, userAgent);

    return this.generateTokens(user);
  }

  // ─── Login por teléfono ──────────────────────────────────
  async loginWithPhone(phone: string, code: string, ip?: string, userAgent?: string) {
    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new UnauthorizedException('Número no registrado');
    }

    if (!user.is_active) {
      throw new UnauthorizedException('Cuenta desactivada');
    }

    const valid = await this.verifyOtpCode(user.id, `phone_verify:${phone}`, code);
    if (!valid) {
      throw new UnauthorizedException('Código inválido o expirado');
    }

    await this.updateLastLogin(user);
    await this.createSession(user.id, ip, userAgent);
    await this.logActivity(user.id, 'login_phone', ip, userAgent);

    return this.generateTokens(user);
  }

  // ─── Registro ────────────────────────────────────────────
  async register(data: RegisterDto, ip?: string, userAgent?: string) {
    const existingEmail = await this.userRepository.findOne({ where: { email: data.email } });
    if (existingEmail) {
      throw new ConflictException('El email ya está registrado');
    }

    const existingUsername = await this.userRepository.findOne({ where: { username: data.username } });
    if (existingUsername) {
      throw new ConflictException('El username ya está en uso');
    }

    if (data.phone) {
      const existingPhone = await this.userRepository.findOne({ where: { phone: data.phone } });
      if (existingPhone) {
        throw new ConflictException('El teléfono ya está registrado');
      }
    }

    const passwordHash = await bcrypt.hash(data.password, 12);
    const user = this.userRepository.create({
      email: data.email,
      password_hash: passwordHash,
      first_name: data.firstName,
      last_name: data.lastName,
      username: data.username,
      phone: data.phone || undefined,
      role: 'client',
      is_active: true,
      connected_providers: JSON.stringify({}),
    });

    await this.userRepository.save(user);

    const verifyToken = this.jwtService.sign(
      { sub: user.id, type: 'email_verify' },
      { expiresIn: `${this.EMAIL_VERIFY_EXPIRY_HOURS}h` },
    );

    await this.emailService.sendWelcomeEmail({
      to: user.email,
      name: `${user.first_name} ${user.last_name}`,
    });

    await this.createSession(user.id, ip, userAgent);
    await this.logActivity(user.id, 'register', ip, userAgent);

    const tokens = await this.generateTokens(user);
    return {
      ...tokens,
      emailVerificationToken: verifyToken,
    };
  }

  // ─── Refresh Token ──────────────────────────────────────
  async refreshToken(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      const user = await this.userRepository.findOne({ where: { id: payload.sub } });
      if (!user || !user.is_active) {
        throw new UnauthorizedException('Token inválido');
      }
      return this.generateTokens(user);
    } catch {
      throw new UnauthorizedException('Token inválido o expirado');
    }
  }

  // ─── Perfil ──────────────────────────────────────────────
  async getProfile(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      phoneVerified: user.phone_verified,
      emailVerified: user.email_verified,
      avatar: user.avatar_url,
      role: user.role,
      twoFactorEnabled: user.two_factor_enabled,
      connectedProviders: user.connected_providers ? Object.keys(JSON.parse(user.connected_providers)) : [],
      createdAt: user.created_at,
    };
  }

  // ─── Actualizar Perfil ──────────────────────────────────
  async updateProfile(userId: string, data: UpdateProfileDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (data.username && data.username !== user.username) {
      const existing = await this.userRepository.findOne({ where: { username: data.username } });
      if (existing) {
        throw new ConflictException('El username ya está en uso');
      }
    }

    if (data.phone && data.phone !== user.phone) {
      const existing = await this.userRepository.findOne({ where: { phone: data.phone } });
      if (existing) {
        throw new ConflictException('El teléfono ya está registrado');
      }
      user.phone_verified = false;
    }

    if (data.firstName) user.first_name = data.firstName;
    if (data.lastName) user.last_name = data.lastName;
    if (data.username) user.username = data.username;
    if (data.phone) user.phone = data.phone;

    await this.userRepository.save(user);
    await this.logActivity(userId, 'update_profile');

    return {
      id: user.id,
      email: user.email,
      username: user.username,
      firstName: user.first_name,
      lastName: user.last_name,
      phone: user.phone,
      phoneVerified: user.phone_verified,
      emailVerified: user.email_verified,
      avatar: user.avatar_url,
      role: user.role,
    };
  }

  // ─── Cambiar Contraseña ─────────────────────────────────
  async changePassword(userId: string, data: ChangePasswordDto) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const isPasswordValid = await bcrypt.compare(data.currentPassword, user.password_hash);
    if (!isPasswordValid) {
      throw new BadRequestException('La contraseña actual es incorrecta');
    }

    user.password_hash = await bcrypt.hash(data.newPassword, 12);
    await this.userRepository.save(user);
    await this.logActivity(userId, 'change_password');

    return { message: 'Contraseña actualizada correctamente' };
  }

  // ─── Forgot Password ────────────────────────────────────
  async forgotPassword(email: string) {
    const user = await this.userRepository.findOne({ where: { email } });
    if (!user) {
      return { message: 'Si el email existe, recibirás un enlace de recuperación' };
    }

    const resetToken = this.jwtService.sign(
      { sub: user.id, type: 'password_reset' },
      { expiresIn: `${this.RESET_TOKEN_EXPIRY_HOURS}h` },
    );

    const resetUrl = `${this.configService.get('APP_URL', 'http://localhost:3000')}/reset-password?token=${resetToken}`;

    await this.emailService.sendEmail({
      to: user.email,
      subject: 'Recuperación de contraseña',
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
            <div class="header"><h1>Recuperación de Contraseña</h1></div>
            <div class="content">
              <p>Hola ${user.first_name},</p>
              <p>Recibimos una solicitud para restablecer tu contraseña.</p>
              <p style="text-align: center; margin-top: 30px;">
                <a href="${resetUrl}" class="button">Restablecer Contraseña</a>
              </p>
              <p>Si no solicitaste este cambio, ignora este mensaje.</p>
              <p>Este enlace expira en ${this.RESET_TOKEN_EXPIRY_HOURS} hora(s).</p>
              <p>¡Saludos!<br><strong>Equipo Complejo Alfa</strong></p>
            </div>
            <div class="footer">© ${new Date().getFullYear()} Complejo Alfa. Todos los derechos reservados.</div>
          </div>
        </body>
        </html>
      `,
    });

    await this.logActivity(user.id, 'forgot_password');

    return { message: 'Si el email existe, recibirás un enlace de recuperación' };
  }

  // ─── Reset Password ─────────────────────────────────────
  async resetPassword(token: string, password: string) {
    try {
      const payload = this.jwtService.verify(token);
      if (payload.type !== 'password_reset') {
        throw new BadRequestException('Token inválido');
      }

      const user = await this.userRepository.findOne({ where: { id: payload.sub } });
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }

      user.password_hash = await bcrypt.hash(password, 12);
      await this.userRepository.save(user);
      await this.logActivity(user.id, 'reset_password');

      return { message: 'Contraseña restablecida correctamente' };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Token inválido o expirado');
    }
  }

  // ─── Verificar Email ────────────────────────────────────
  async verifyEmail(token: string) {
    try {
      const payload = this.jwtService.verify(token);
      if (payload.type !== 'email_verify') {
        throw new BadRequestException('Token inválido');
      }

      const user = await this.userRepository.findOne({ where: { id: payload.sub } });
      if (!user) {
        throw new NotFoundException('Usuario no encontrado');
      }

      user.email_verified = true;
      user.is_verified = true;
      await this.userRepository.save(user);
      await this.logActivity(user.id, 'verify_email');

      return { message: 'Email verificado correctamente' };
    } catch (error) {
      if (error instanceof BadRequestException || error instanceof NotFoundException) {
        throw error;
      }
      throw new BadRequestException('Token inválido o expirado');
    }
  }

  // ─── Enviar Código SMS ──────────────────────────────────
  async sendPhoneCode(phone: string) {
    const user = await this.userRepository.findOne({ where: { phone } });
    if (!user) {
      throw new NotFoundException('Número no registrado');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const key = `phone_verify:${phone}`;

    await this.storeOtpCode(user.id, key, code, this.OTP_EXPIRY_MINUTES);

    if (process.env.NODE_ENV !== 'production') {
      console.log(`[DEV] OTP para ${phone}: ${code}`);
    }

    return { message: 'Código enviado correctamente', ...(process.env.NODE_ENV !== 'production' && { code }) };
  }

  // ─── Verificar Teléfono ─────────────────────────────────
  async verifyPhone(userId: string, code: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!user.phone) {
      throw new BadRequestException('No hay teléfono configurado');
    }

    const valid = await this.verifyOtpCode(user.id, `phone_verify:${user.phone}`, code);
    if (!valid) {
      throw new BadRequestException('Código inválido o expirado');
    }

    user.phone_verified = true;
    await this.userRepository.save(user);
    await this.logActivity(userId, 'verify_phone');

    return { message: 'Teléfono verificado correctamente' };
  }

  // ─── Habilitar 2FA ──────────────────────────────────────
  async enable2FA(userId: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (user.two_factor_enabled) {
      throw new BadRequestException('2FA ya está habilitado');
    }

    const secret = this.generateSecret();
    const otpauthUrl = this.generateOtpauthUrl(user.email, secret);

    user.two_factor_secret = secret;
    await this.userRepository.save(user);

    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(otpauthUrl)}`;

    return {
      secret,
      qrCode: qrCodeUrl,
      otpauthUrl,
      message: 'Escanea el código QR con tu aplicación de autenticación',
    };
  }

  // ─── Deshabilitar 2FA ───────────────────────────────────
  async disable2FA(userId: string, code: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!user.two_factor_enabled) {
      throw new BadRequestException('2FA no está habilitado');
    }

    const isValid = this.verifyTotp(user.two_factor_secret!, code);
    if (!isValid) {
      throw new BadRequestException('Código 2FA inválido');
    }

    user.two_factor_enabled = false;
    user.two_factor_secret = null;
    await this.userRepository.save(user);
    await this.logActivity(userId, 'disable_2fa');

    return { message: '2FA deshabilitado correctamente' };
  }

  // ─── Verificar 2FA ──────────────────────────────────────
  async verify2FA(userId: string, code: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    if (!user.two_factor_enabled || !user.two_factor_secret) {
      throw new BadRequestException('2FA no está habilitado');
    }

    const isValid = this.verifyTotp(user.two_factor_secret!, code);
    if (!isValid) {
      throw new BadRequestException('Código 2FA inválido');
    }

    await this.logActivity(userId, 'verify_2fa');

    return this.generateTokens(user);
  }

  // ─── Vincular Proveedor ─────────────────────────────────
  async linkProvider(userId: string, provider: string, providerData: Record<string, any>) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const providers: Record<string, any> = user.connected_providers ? JSON.parse(user.connected_providers) : {};
    providers[provider] = {
      ...providerData,
      linkedAt: new Date().toISOString(),
    };

    user.connected_providers = JSON.stringify(providers);
    await this.userRepository.save(user);
    await this.logActivity(userId, `link_${provider}`);

    return {
      message: `${provider} vinculado correctamente`,
      providers: Object.keys(providers),
    };
  }

  // ─── Desvincular Proveedor ──────────────────────────────
  async unlinkProvider(userId: string, provider: string) {
    const user = await this.userRepository.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado');
    }

    const providers: Record<string, any> = user.connected_providers ? JSON.parse(user.connected_providers) : {};
    if (!providers[provider]) {
      throw new BadRequestException(`${provider} no está vinculado`);
    }

    delete providers[provider];
    user.connected_providers = JSON.stringify(providers);
    await this.userRepository.save(user);
    await this.logActivity(userId, `unlink_${provider}`);

    return {
      message: `${provider} desvinculado correctamente`,
      providers: Object.keys(providers),
    };
  }

  // ─── Sesiones ───────────────────────────────────────────
  async getSessions(userId: string) {
    return this.sessionRepository.find({
      where: { userId, isActive: true },
      order: { lastActive: 'DESC' },
    });
  }

  async revokeSession(userId: string, sessionId: string) {
    const session = await this.sessionRepository.findOne({
      where: { id: sessionId, userId },
    });

    if (!session) {
      throw new NotFoundException('Sesión no encontrada');
    }

    session.isActive = false;
    await this.sessionRepository.save(session);
    await this.logActivity(userId, 'revoke_session');

    return { message: 'Sesión cerrada correctamente' };
  }

  async revokeAllSessions(userId: string) {
    await this.sessionRepository.update(
      { userId, isActive: true },
      { isActive: false },
    );
    await this.logActivity(userId, 'revoke_all_sessions');

    return { message: 'Todas las sesiones han sido cerradas' };
  }

  // ─── Actividad ──────────────────────────────────────────
  async getActivity(userId: string) {
    return this.activityRepository.find({
      where: { userId },
      order: { createdAt: 'DESC' },
      take: 50,
    });
  }

  // ─── Helpers Privados ──────────────────────────────────
  private generateTokens(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    const jwtExpiration = this.configService.get('JWT_EXPIRATION', '15m');
    const accessToken = this.jwtService.sign(payload, { expiresIn: jwtExpiration });
    const refreshToken = this.jwtService.sign(
      { sub: user.id, type: 'refresh' },
      { expiresIn: '7d' },
    );

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
        firstName: user.first_name,
        lastName: user.last_name,
        role: user.role,
        avatar: user.avatar_url,
        twoFactorEnabled: user.two_factor_enabled,
      },
    };
  }

  private async updateLastLogin(user: User) {
    user.last_login_at = new Date();
    user.login_count += 1;
    await this.userRepository.save(user);
  }

  private async createSession(userId: string, ip?: string, userAgent?: string) {
    const session = this.sessionRepository.create({
      userId,
      ip: ip || undefined,
      deviceInfo: userAgent || undefined,
      lastActive: new Date(),
      isActive: true,
    } as any);
    return this.sessionRepository.save(session);
  }

  private async logActivity(userId: string, action: string, ip?: string, userAgent?: string) {
    const activity = this.activityRepository.create({
      userId,
      action,
      ip: ip || undefined,
      userAgent: userAgent || undefined,
    } as any);
    return this.activityRepository.save(activity);
  }

  private generateSecret(): string {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
    const randomBytes = crypto.randomBytes(32);
    let secret = '';
    for (let i = 0; i < 32; i++) {
      secret += chars.charAt(randomBytes[i] % chars.length);
    }
    return secret;
  }

  private generateOtpauthUrl(email: string, secret: string): string {
    const issuer = encodeURIComponent('ComplejoAlfa');
    const account = encodeURIComponent(email);
    return `otpauth://totp/${issuer}:${account}?secret=${secret}&issuer=${issuer}&algorithm=SHA1&digits=6&period=30`;
  }

  private verifyTotp(secret: string, token: string): boolean {
    const epoch = Math.floor(Date.now() / 1000);
    const timeStep = Math.floor(epoch / 30);

    for (let i = -1; i <= 1; i++) {
      const counter = timeStep + i;
      const expected = this.generateTotpCode(secret, counter);
      if (expected === token) {
        return true;
      }
    }
    return false;
  }

  private generateTotpCode(secret: string, counter: number): string {
    const buffer = Buffer.alloc(8);
    buffer.writeBigInt64BE(BigInt(counter));

    const hmac = crypto.createHmac('sha1', Buffer.from(secret, 'base64'));
    hmac.update(buffer);
    const hash = hmac.digest();

    const offset = hash[hash.length - 1] & 0x0f;
    const code =
      ((hash[offset] & 0x7f) << 24) |
      ((hash[offset + 1] & 0xff) << 16) |
      ((hash[offset + 2] & 0xff) << 8) |
      (hash[offset + 3] & 0xff);

    const otp = (code % 1000000).toString().padStart(6, '0');
    return otp;
  }

  private async storeOtpCode(userId: string, key: string, code: string, expiryMinutes: number) {
    const expiresAt = new Date(Date.now() + expiryMinutes * 60 * 1000);

    const existing = await this.activityRepository.findOne({
      where: {
        userId,
        action: `otp:${key}`,
      },
      order: { createdAt: 'DESC' },
    });

    if (existing) {
      existing.userAgent = JSON.stringify({ code, expiresAt: expiresAt.toISOString() });
      await this.activityRepository.save(existing);
    } else {
      const activity = this.activityRepository.create({
        userId,
        action: `otp:${key}`,
        userAgent: JSON.stringify({ code, expiresAt: expiresAt.toISOString() }),
      } as any);
      await this.activityRepository.save(activity);
    }
  }

  private async verifyOtpCode(userId: string, key: string, code: string): Promise<boolean> {
    const record = await this.activityRepository.findOne({
      where: {
        userId,
        action: `otp:${key}`,
      },
      order: { createdAt: 'DESC' },
    });

    if (!record || !record.userAgent) {
      return false;
    }

    try {
      const data = JSON.parse(record.userAgent);
      const expiresAt = new Date(data.expiresAt);
      if (expiresAt < new Date()) {
        return false;
      }
      return data.code === code;
    } catch {
      return false;
    }
  }
}
