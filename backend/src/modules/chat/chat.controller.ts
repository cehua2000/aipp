import {
  Controller,
  Post,
  Body,
  UseGuards,
  Sse,
  Param,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Observable, from } from 'rxjs';
import { ChatService } from './chat.service';
import { ChatRequestDto } from './dto/chat.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';

@ApiTags('对话服务')
@Controller('chat')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class ChatController {
  constructor(private chatService: ChatService) {}

  @Post('completions')
  @ApiOperation({ summary: '发送对话请求' })
  async chat(@CurrentUser('id') userId: string, @Body() dto: ChatRequestDto) {
    return this.chatService.chat(userId, dto);
  }

  @Sse('stream')
  @ApiOperation({ summary: '流式对话' })
  streamChat(
    @CurrentUser('id') userId: string,
    @Query() query: any,
  ): Observable<MessageEvent> {
    const dto: ChatRequestDto = {
      model: query.model,
      messages: JSON.parse(query.messages || '[]'),
      temperature: parseFloat(query.temperature) || 0.7,
      maxTokens: parseInt(query.maxTokens) || 2000,
      conversationId: query.conversationId,
      stream: true,
    };

    return from(this.chatService.streamChat(userId, dto)) as any;
  }
}
