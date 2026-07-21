import { IsString, IsNotEmpty, Length, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class Enable2FaDto {
  @ApiPropertyOptional({ example: '123456' })
  @IsString()
  @Length(6, 6)
  @IsOptional()
  code?: string;
}
