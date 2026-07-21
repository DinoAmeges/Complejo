import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, IsEnum, IsDateString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { invoice_status } from '../../../common/enums';

export class CreateInvoiceDto {
  @ApiProperty({ example: 150.00 })
  @IsNumber()
  @IsNotEmpty()
  subtotal: number;

  @ApiPropertyOptional({ example: 22.50 })
  @IsNumber()
  @IsOptional()
  tax?: number;

  @ApiPropertyOptional({ example: 10.00 })
  @IsNumber()
  @IsOptional()
  discount?: number;

  @ApiProperty({ example: 162.50 })
  @IsNumber()
  @IsNotEmpty()
  total: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiPropertyOptional()
  @IsDateString()
  @IsOptional()
  due_date?: string;

  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  user_id: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  related_entity_type?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  related_entity_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ enum: invoice_status })
  @IsEnum(invoice_status)
  @IsOptional()
  status?: invoice_status;
}
