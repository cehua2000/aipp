import { ApiProperty, PartialType } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsEnum,
  IsObject,
  IsNumber,
} from 'class-validator';

export enum ModelStatus {
  ACTIVE = 'ACTIVE',
  INACTIVE = 'INACTIVE',
  MAINTENANCE = 'MAINTENANCE',
}

export class CreateModelDto {
  @ApiProperty({ example: 'gpt-4' })
  @IsString()
  name: string;

  @ApiProperty({ example: 'OpenAI' })
  @IsString()
  provider: string;

  @ApiProperty({ example: 'https://api.openai.com/v1' })
  @IsString()
  endpoint: string;

  @ApiProperty({ example: 'sk-xxx' })
  @IsString()
  apiKey: string;

  @ApiProperty({ required: false, example: '{"temperature": 0.7}' })
  @IsOptional()
  @IsString()
  config?: string;

  @ApiProperty({
    required: false,
    example: '{"input": 0.03, "output": 0.06}',
  })
  @IsOptional()
  @IsString()
  pricing?: string;

  @ApiProperty({ required: false, example: 'chat,code,reasoning' })
  @IsOptional()
  @IsString()
  capabilities?: string;
}

export class UpdateModelDto extends PartialType(CreateModelDto) {
  @ApiProperty({ required: false, enum: ModelStatus })
  @IsOptional()
  @IsEnum(ModelStatus)
  status?: ModelStatus;
}

export class ModelQueryDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  provider?: string;

  @ApiProperty({ required: false, enum: ModelStatus })
  @IsOptional()
  @IsEnum(ModelStatus)
  status?: ModelStatus;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({ required: false, default: 1 })
  @IsOptional()
  @IsNumber()
  page?: number;

  @ApiProperty({ required: false, default: 10 })
  @IsOptional()
  @IsNumber()
  pageSize?: number;
}
