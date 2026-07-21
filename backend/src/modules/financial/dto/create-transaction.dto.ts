import { IsNotEmpty, IsNumber, IsOptional, IsString, IsEnum, IsUUID } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { transaction_type } from '../../../common/enums';

export class CreateTransactionDto {
  @ApiProperty({ enum: transaction_type })
  @IsEnum(transaction_type)
  @IsNotEmpty()
  type: transaction_type;

  @ApiProperty({ example: 150.00 })
  @IsNumber()
  @IsNotEmpty()
  amount: number;

  @ApiPropertyOptional({ example: 'USD' })
  @IsString()
  @IsOptional()
  currency?: string;

  @ApiProperty({ example: 'Pago de cliente' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  reference_id?: string;

  @ApiPropertyOptional()
  @IsUUID()
  @IsOptional()
  user_id?: string;

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  account_id?: string;

  @ApiPropertyOptional()
  @IsOptional()
  metadata?: Record<string, unknown>;
}
