import { Controller, Get, Post, Put, Param, Body, Query, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PromotionsService } from './promotions.service';
import { CreatePromotionDto } from './dto/create-promotion.dto';
import { Roles } from '../../core/decorators/roles.decorator';
import { user_role } from '../../common/enums/user-role.enum';

@ApiTags('promotions')
@Controller('promotions')
export class PromotionsController {
  constructor(private readonly promotionsService: PromotionsService) {}

  @Post()
  @ApiBearerAuth()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Crear una promoción' })
  createPromotion(@Body() dto: CreatePromotionDto) {
    return this.promotionsService.createPromotion(dto);
  }

  @Get()
  @ApiOperation({ summary: 'Listar todas las promociones' })
  findAllPromotions() {
    return this.promotionsService.findAllPromotions();
  }

  @Get('active')
  @ApiOperation({ summary: 'Listar promociones activas' })
  findActivePromotions() {
    return this.promotionsService.findActivePromotions();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Obtener promoción por ID' })
  findOnePromotion(@Param('id', ParseUUIDPipe) id: string) {
    return this.promotionsService.findOnePromotion(id);
  }

  @Put(':id')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Actualizar promoción' })
  updatePromotion(@Param('id', ParseUUIDPipe) id: string, @Body() dto: Partial<CreatePromotionDto>) {
    return this.promotionsService.updatePromotion(id, dto);
  }

  @Post('coupons')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Crear un cupón' })
  createCoupon(
    @Body('code') code: string,
    @Body() dto: Partial<any>,
  ) {
    return this.promotionsService.createCoupon(code, dto);
  }

  @Get('coupons')
  @ApiBearerAuth()
  @Roles(user_role.ADMIN)
  @ApiOperation({ summary: 'Listar todos los cupones' })
  findAllCoupons() {
    return this.promotionsService.findAllCoupons();
  }

  @Post('coupons/validate')
  @ApiOperation({ summary: 'Validar un cupón' })
  validateCoupon(@Body('code') code: string) {
    return this.promotionsService.validateCoupon(code);
  }

  @Post('coupons/apply')
  @ApiOperation({ summary: 'Aplicar un cupón' })
  applyCoupon(@Body('code') code: string) {
    return this.promotionsService.applyCoupon(code);
  }
}
