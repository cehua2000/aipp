import { ApiProperty } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ChatMessage {
  @ApiProperty({ example: 'user' })
  @IsString()
  role: string;

  @ApiProperty({ example: '你好，请介绍一下自己' })
  @IsString()
  content: string;
}

export class ChatRequestDto {
  @ApiProperty({ example: 'gpt-4' })
  @IsString()
  model: string;

  @ApiProperty({ type: [ChatMessage] })
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ChatMessage)
  messages: ChatMessage[];

  @ApiProperty({ required: false, example: 0.7 })
  @IsOptional()
  @IsNumber()
  temperature?: number;

  @ApiProperty({ required: false, example: 2000 })
  @IsOptional()
  @IsNumber()
  maxTokens?: number;

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  conversationId?: string;

  @ApiProperty({ required: false, default: false })
  @IsOptional()
  stream?: boolean;
}

export class ChatResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  model: string;

  @ApiProperty()
  content: string;

  @ApiProperty()
  tokens: number;

  @ApiProperty()
  conversationId: string;

  @ApiProperty()
  createdAt: Date;
}
