import { IsString, MaxLength, IsOptional, Matches } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: 'Juan' })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  firstName?: string;

  @ApiPropertyOptional({ example: 'Pérez' })
  @IsString()
  @MaxLength(100)
  @IsOptional()
  lastName?: string;

  @ApiPropertyOptional({ example: '+5491155551234' })
  @IsString()
  @Matches(/^\+[1-9]\d{6,14}$/)
  @IsOptional()
  phone?: string;

  @ApiPropertyOptional({ example: 'juanperez' })
  @IsString()
  @MaxLength(50)
  @IsOptional()
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'El username solo puede contener letras, números y guiones bajos',
  })
  username?: string;
}
