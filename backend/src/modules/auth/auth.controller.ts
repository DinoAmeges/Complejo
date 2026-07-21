import {
  Controller,
  Post,
  Body,
  Get,
  Put,
  Delete,
  Param,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { Public } from '../../core/decorators/public.decorator';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';
import { LoginDto } from './dto/login.dto';
import { LoginPhoneDto } from './dto/login-phone.dto';
import { RegisterDto } from './dto/register.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ForgotPasswordDto } from './dto/forgot-password.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { VerifyCodeDto } from './dto/verify-code.dto';
import { Enable2FaDto } from './dto/enable-2fa.dto';
import { Disable2FaDto } from './dto/disable-2fa.dto';
import { LinkProviderDto } from './dto/link-provider.dto';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión con email y contraseña' })
  async login(@Body() dto: LoginDto, @Request() req: any) {
    return this.authService.login(dto.email, dto.password, req.ip, req.headers['user-agent']);
  }

  @Public()
  @Post('login-phone')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión con teléfono y código OTP' })
  async loginWithPhone(@Body() dto: LoginPhoneDto, @Request() req: any) {
    return this.authService.loginWithPhone(dto.phone, dto.code, req.ip, req.headers['user-agent']);
  }

  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Registrar nuevo usuario' })
  async register(@Body() dto: RegisterDto, @Request() req: any) {
    return this.authService.register(dto, req.ip, req.headers['user-agent']);
  }

  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refrescar tokens de acceso' })
  async refresh(@Body('refreshToken') refreshToken: string) {
    return this.authService.refreshToken(refreshToken);
  }

  @Get('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener perfil del usuario autenticado' })
  async getProfile(@Request() req: any) {
    return this.authService.getProfile(req.user?.id || req.user?.sub);
  }

  @Put('profile')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Actualizar perfil del usuario' })
  async updateProfile(@Request() req: any, @Body() dto: UpdateProfileDto) {
    return this.authService.updateProfile(req.user?.id || req.user?.sub, dto);
  }

  @Put('change-password')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cambiar contraseña' })
  async changePassword(@Request() req: any, @Body() dto: ChangePasswordDto) {
    return this.authService.changePassword(req.user?.id || req.user?.sub, dto);
  }

  @Public()
  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Solicitar recuperación de contraseña' })
  async forgotPassword(@Body() dto: ForgotPasswordDto) {
    return this.authService.forgotPassword(dto.email);
  }

  @Public()
  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Restablecer contraseña con token' })
  async resetPassword(@Body() dto: ResetPasswordDto) {
    return this.authService.resetPassword(dto.token, dto.password);
  }

  @Public()
  @Post('verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verificar email con token' })
  async verifyEmail(@Body('token') token: string) {
    return this.authService.verifyEmail(token);
  }

  @Public()
  @Post('send-phone-code')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enviar código SMS de verificación' })
  async sendPhoneCode(@Body('phone') phone: string) {
    return this.authService.sendPhoneCode(phone);
  }

  @Post('verify-phone')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verificar código SMS de teléfono' })
  async verifyPhone(@Request() req: any, @Body() dto: VerifyCodeDto) {
    return this.authService.verifyPhone(req.user?.id || req.user?.sub, dto.code);
  }

  @Post('2fa/enable')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Habilitar autenticación de dos factores' })
  async enable2FA(@Request() req: any) {
    return this.authService.enable2FA(req.user?.id || req.user?.sub);
  }

  @Post('2fa/disable')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Deshabilitar autenticación de dos factores' })
  async disable2FA(@Request() req: any, @Body() dto: Disable2FaDto) {
    return this.authService.disable2FA(req.user?.id || req.user?.sub, dto.code);
  }

  @Post('2fa/verify')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verificar código 2FA (para login)' })
  async verify2FA(@Request() req: any, @Body() dto: VerifyCodeDto) {
    return this.authService.verify2FA(req.user?.id || req.user?.sub, dto.code);
  }

  @Post('link/:provider')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiParam({ name: 'provider', enum: ['google', 'github', 'facebook', 'twitter', 'discord'] })
  @ApiOperation({ summary: 'Vincular cuenta de red social' })
  async linkProvider(
    @Request() req: any,
    @Param('provider') provider: string,
    @Body() dto: LinkProviderDto,
  ) {
    return this.authService.linkProvider(
      req.user?.id || req.user?.sub,
      provider,
      { providerToken: dto.providerToken, ...dto.providerData },
    );
  }

  @Delete('unlink/:provider')
  @ApiBearerAuth()
  @ApiParam({ name: 'provider', enum: ['google', 'github', 'facebook', 'twitter', 'discord'] })
  @ApiOperation({ summary: 'Desvincular cuenta de red social' })
  async unlinkProvider(@Request() req: any, @Param('provider') provider: string) {
    return this.authService.unlinkProvider(req.user?.id || req.user?.sub, provider);
  }

  @Get('sessions')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener sesiones activas' })
  async getSessions(@Request() req: any) {
    return this.authService.getSessions(req.user?.id || req.user?.sub);
  }

  @Delete('sessions/:id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Cerrar una sesión específica' })
  async revokeSession(@Request() req: any, @Param('id') sessionId: string) {
    return this.authService.revokeSession(req.user?.id || req.user?.sub, sessionId);
  }

  @Delete('sessions')
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Cerrar todas las sesiones' })
  async revokeAllSessions(@Request() req: any) {
    return this.authService.revokeAllSessions(req.user?.id || req.user?.sub);
  }

  @Get('activity')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener historial de actividad' })
  async getActivity(@Request() req: any) {
    return this.authService.getActivity(req.user?.id || req.user?.sub);
  }
}
