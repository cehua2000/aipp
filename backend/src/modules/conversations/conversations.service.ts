import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { ConversationQueryDto, UpdateConversationDto } from './dto/conversations.dto';

@Injectable()
export class ConversationsService {
  constructor(private prisma: PrismaService) {}

  async findAll(userId: string, query: ConversationQueryDto) {
    const { search, page = 1, pageSize = 20 } = query;
    const skip = (page - 1) * pageSize;

    const where: any = { userId };
    if (search) {
      where.OR = [
        { title: { contains: search } },
        {
          messages: {
            some: {
              content: { contains: search },
            },
          },
        },
      ];
    }

    const [total, conversations] = await Promise.all([
      this.prisma.conversation.count({ where }),
      this.prisma.conversation.findMany({
        where,
        skip,
        take: pageSize,
        include: {
          model: {
            select: { id: true, name: true, provider: true },
          },
          messages: {
            take: 1,
            orderBy: { createdAt: 'asc' },
          },
          _count: {
            select: { messages: true },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
    ]);

    return {
      total,
      page,
      pageSize,
      data: conversations.map((conv) => ({
        id: conv.id,
        title: conv.title,
        model: conv.model,
        messageCount: conv._count.messages,
        firstMessage: conv.messages[0]?.content?.slice(0, 100),
        createdAt: conv.createdAt,
        updatedAt: conv.updatedAt,
      })),
    };
  }

  async findOne(id: string, userId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
      include: {
        model: {
          select: { id: true, name: true, provider: true },
        },
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      throw new NotFoundException('会话不存在');
    }

    if (conversation.userId !== userId) {
      throw new NotFoundException('会话不存在');
    }

    return conversation;
  }

  async update(id: string, userId: string, dto: UpdateConversationDto) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation || conversation.userId !== userId) {
      throw new NotFoundException('会话不存在');
    }

    return this.prisma.conversation.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string) {
    const conversation = await this.prisma.conversation.findUnique({
      where: { id },
    });

    if (!conversation || conversation.userId !== userId) {
      throw new NotFoundException('会话不存在');
    }

    await this.prisma.conversation.delete({ where: { id } });

    return { message: '会话已删除' };
  }

  async getStats(userId: string) {
    const [totalConversations, totalMessages, totalTokens] = await Promise.all([
      this.prisma.conversation.count({ where: { userId } }),
      this.prisma.message.count({ where: { userId } }),
      this.prisma.message.aggregate({
        where: { userId, tokens: { not: null } },
        _sum: { tokens: true },
      }),
    ]);

    const modelUsage = await this.prisma.message.groupBy({
      by: ['modelId'],
      where: { userId },
      _count: { id: true },
    });

    const modelIds = modelUsage.map((m) => m.modelId).filter((id): id is string => Boolean(id));
    const models = await this.prisma.model.findMany({
      where: { id: { in: modelIds } },
    });

    const modelStats = modelUsage.map((m) => {
      const model = models.find((model) => model.id === m.modelId);
      return {
        modelId: m.modelId,
        modelName: model?.name || 'Unknown',
        count: m._count.id,
      };
    });

    return {
      totalConversations,
      totalMessages,
      totalTokens: totalTokens._sum.tokens || 0,
      modelUsage: modelStats,
    };
  }
}
