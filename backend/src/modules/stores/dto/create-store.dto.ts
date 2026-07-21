import { IsNotEmpty, IsOptional, IsString, IsUUID, IsNumber, IsBoolean, IsEmail, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { account_status } from '../../../common/enums';

export class CreateStoreDto {
  @ApiProperty({ example: 'Tienda Alpha' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiPropertyOptional({ example: 'La mejor tienda del complejo' })
  @IsString()
  @IsOptional()
  description?: string;

  @ApiProperty({ example: 'tienda-alpha' })
  @IsString()
  @IsNotEmpty()
  slug: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  owner_id: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  logo?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  banner?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  address?: string;

  @ApiPropertyOptional({ example: 'Buenos Aires' })
  @IsString()
  @IsOptional()
  city?: string;

  @ApiPropertyOptional({ example: 'Argentina' })
  @IsString()
  @IsOptional()
  country?: string;

  @ApiPropertyOptional({ example: '+54 11 1234-5678' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: 'contacto@tienda.com' })
  @IsEmail()
  @IsOptional()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  business_hours?: Record<string, unknown>;

  @ApiPropertyOptional({ example: 5.00 })
  @IsNumber()
  @IsOptional()
  commission_rate?: number;

  @ApiPropertyOptional()
  @IsBoolean()
  @IsOptional()
  is_featured?: boolean;
}
