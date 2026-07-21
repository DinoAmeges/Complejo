import { IsNotEmpty, IsNumber, IsOptional, IsString, IsUUID, IsEnum } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { payment_method, payment_status } from '../../../common/enums';

export class CreatePaymentDto {
  @ApiProperty()
  @IsUUID()
  @IsNotEmpty()
  invoice_id: string;

  @ApiProperty({ example: 162.50 })
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({ enum: payment_method })
  @IsEnum(payment_method)
  @IsNotEmpty()
  method: payment_method;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  transaction_reference?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  notes?: string;

  @ApiPropertyOptional({ enum: payment_status })
  @IsEnum(payment_status)
  @IsOptional()
  status?: payment_status;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  user_id?: string;
}
