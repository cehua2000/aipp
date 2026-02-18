import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ChatRequestDto, ChatResponseDto } from './dto/chat.dto';
import { v4 as uuidv4 } from 'uuid';

interface ModelAdapter {
  chat(messages: any[], options: any): Promise<any>;
  streamChat(messages: any[], options: any): AsyncGenerator<string>;
}

@Injectable()
export class ChatService {
  private modelAdapters: Map<string, ModelAdapter> = new Map();

  constructor(private prisma: PrismaService) {}

  async chat(
    userId: string,
    dto: ChatRequestDto,
  ): Promise<ChatResponseDto> {
    const model = await this.prisma.model.findFirst({
      where: {
        OR: [{ id: dto.model }, { name: dto.model }],
        status: 'ACTIVE',
      },
    });

    if (!model) {
      throw new NotFoundException('模型不存在或不可用');
    }

    let conversation;
    if (dto.conversationId) {
      conversation = await this.prisma.conversation.findUnique({
        where: { id: dto.conversationId },
      });

      if (!conversation || conversation.userId !== userId) {
        throw new NotFoundException('会话不存在');
      }
    } else {
      conversation = await this.prisma.conversation.create({
        data: {
          title: this.generateTitle(dto.messages),
          userId,
          modelId: model.id,
        },
      });
    }

    const userMessage = dto.messages[dto.messages.length - 1];
    await this.prisma.message.create({
      data: {
        role: userMessage.role,
        content: userMessage.content,
        conversationId: conversation.id,
        userId,
        modelId: model.id,
      },
    });

    let responseContent = '';
    let tokens = 0;

    try {
      const adapter = this.getAdapter(model.provider);
      const result = await adapter.chat(dto.messages, {
        model: model.name,
        endpoint: model.endpoint,
        apiKey: model.apiKey,
        temperature: dto.temperature,
        maxTokens: dto.maxTokens,
      });

      responseContent = result.content;
      tokens = result.tokens || 0;
    } catch (error: any) {
      responseContent = `抱歉，模型调用失败：${error.message}`;
    }

    const assistantMessage = await this.prisma.message.create({
      data: {
        role: 'assistant',
        content: responseContent,
        tokens,
        conversationId: conversation.id,
        userId,
        modelId: model.id,
      },
    });

    await this.prisma.conversation.update({
      where: { id: conversation.id },
      data: { updatedAt: new Date() },
    });

    await this.logUsage(userId, model.name, tokens);

    return {
      id: assistantMessage.id,
      model: model.name,
      content: responseContent,
      tokens,
      conversationId: conversation.id,
      createdAt: assistantMessage.createdAt,
    };
  }

  async *streamChat(
    userId: string,
    dto: ChatRequestDto,
  ): AsyncGenerator<string> {
    const model = await this.prisma.model.findFirst({
      where: {
        OR: [{ id: dto.model }, { name: dto.model }],
        status: 'ACTIVE',
      },
    });

    if (!model) {
      throw new NotFoundException('模型不存在或不可用');
    }

    let conversation;
    if (dto.conversationId) {
      conversation = await this.prisma.conversation.findUnique({
        where: { id: dto.conversationId },
      });

      if (!conversation || conversation.userId !== userId) {
        throw new NotFoundException('会话不存在');
      }
    } else {
      conversation = await this.prisma.conversation.create({
        data: {
          title: this.generateTitle(dto.messages),
          userId,
          modelId: model.id,
        },
      });
    }

    const userMessage = dto.messages[dto.messages.length - 1];
    await this.prisma.message.create({
      data: {
        role: userMessage.role,
        content: userMessage.content,
        conversationId: conversation.id,
        userId,
        modelId: model.id,
      },
    });

    yield `data: ${JSON.stringify({ type: 'conversation', id: conversation.id })}\n\n`;

    let fullContent = '';
    try {
      const adapter = this.getAdapter(model.provider);
      for await (const chunk of adapter.streamChat(dto.messages, {
        model: model.name,
        endpoint: model.endpoint,
        apiKey: model.apiKey,
        temperature: dto.temperature,
        maxTokens: dto.maxTokens,
      })) {
        fullContent += chunk;
        yield `data: ${JSON.stringify({ type: 'content', content: chunk })}\n\n`;
      }
    } catch (error: any) {
      yield `data: ${JSON.stringify({ type: 'error', message: error.message })}\n\n`;
    }

    await this.prisma.message.create({
      data: {
        role: 'assistant',
        content: fullContent,
        tokens: Math.ceil(fullContent.length / 4),
        conversationId: conversation.id,
        userId,
        modelId: model.id,
      },
    });

    yield `data: ${JSON.stringify({ type: 'done' })}\n\n`;
  }

  private getAdapter(provider: string): ModelAdapter {
    if (!this.modelAdapters.has(provider)) {
      this.modelAdapters.set(provider, this.createAdapter(provider));
    }
    return this.modelAdapters.get(provider)!;
  }

  private createAdapter(provider: string): ModelAdapter {
    return {
      chat: async (messages, options) => {
        if (provider.toLowerCase() === 'openai' || provider.toLowerCase() === 'mock') {
          return this.mockChat(messages, options);
        }
        return this.mockChat(messages, options);
      },
      streamChat: async function* (messages, options) {
        const result = await this.chat(messages, options);
        const words = result.content.split('');
        for (const word of words) {
          yield word;
          await new Promise((r) => setTimeout(r, 20));
        }
      },
    };
  }

  private async mockChat(messages: any[], options: any): Promise<any> {
    const lastMessage = messages[messages.length - 1];
    const response = `这是一个模拟响应。您的问题是："${lastMessage.content}"。\n\n作为AI助手，我很乐意帮助您解答问题。在实际部署中，这里会调用真实的大模型API来生成响应。`;
    
    return {
      content: response,
      tokens: Math.ceil(response.length / 4),
    };
  }

  private generateTitle(messages: any[]): string {
    const firstMessage = messages[0]?.content || '新对话';
    return firstMessage.slice(0, 50) + (firstMessage.length > 50 ? '...' : '');
  }

  private async logUsage(userId: string, model: string, tokens: number) {
    await this.prisma.usageLog.create({
      data: {
        action: 'chat',
        model,
        tokens,
        userId,
      },
    });
  }
}
