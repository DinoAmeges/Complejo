import { IsNotEmpty, IsNumber, IsOptional, IsString, IsBoolean, IsDateString, IsArray } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePromotionDto {
  @ApiProperty({ example: 'Black Friday 2024' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'Descuento especial de Black Friday' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiPropertyOptional({ example: 20 })
  @IsNumber()
  @IsOptional()
  discount_percentage?: number;

  @ApiPropertyOptional({ example: 10.00 })
  @IsNumber()
  @IsOptional()
  discount_amount?: number;

  @ApiPropertyOptional({ example: 50.00 })
  @IsNumber()
  @IsOptional()
  minimum_purchase?: number;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  start_date: string;

  @ApiProperty()
  @IsDateString()
  @IsNotEmpty()
  end_date: string;

  @ApiPropertyOptional({ example: 100 })
  @IsNumber()
  @IsOptional()
  usage_limit?: number;

  @ApiPropertyOptional({ example: true })
  @IsBoolean()
  @IsOptional()
  is_active?: boolean;

  @ApiPropertyOptional({ example: 'all' })
  @IsString()
  @IsOptional()
  applies_to?: string;

  @ApiPropertyOptional({ type: [String] })
  @IsArray()
  @IsOptional()
  target_ids?: string[];
}
