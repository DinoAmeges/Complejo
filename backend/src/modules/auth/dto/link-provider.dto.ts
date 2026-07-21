import { IsString, IsNotEmpty, IsObject, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class LinkProviderDto {
  @ApiProperty({ example: 'google' })
  @IsString()
  @IsNotEmpty()
  provider: string;

  @ApiProperty({ example: 'ya29.a0AfH6SMB...' })
  @IsString()
  @IsNotEmpty()
  providerToken: string;

  @ApiPropertyOptional({ example: { id: '12345', email: 'user@gmail.com' } })
  @IsObject()
  @IsOptional()
  providerData?: Record<string, any>;
}
