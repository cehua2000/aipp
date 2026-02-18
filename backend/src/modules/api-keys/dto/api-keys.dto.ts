import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsDateString,
} from 'class-validator';

export enum KeyStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  EXPIRED = 'EXPIRED',
}

export class CreateApiKeyDto {
  @ApiProperty({ example: '开发环境密钥' })
  @IsString()
  name: string;

  @ApiProperty({ required: false, example: 'gpt-4,claude-3' })
  @IsOptional()
  @IsString()
  permissions?: string;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;
}

export class UpdateApiKeyDto extends PartialType(CreateApiKeyDto) {
  @ApiProperty({ required: false, enum: KeyStatus })
  @IsOptional()
  @IsEnum(KeyStatus)
  status?: KeyStatus;
}

export class ApiKeyQueryDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, enum: KeyStatus })
  @IsOptional()
  @IsEnum(KeyStatus)
  status?: KeyStatus;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  page?: number;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  pageSize?: number;
}
