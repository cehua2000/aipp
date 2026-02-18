import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateApiKeyDto, UpdateApiKeyDto, ApiKeyQueryDto } from './dto/api-keys.dto';
import { randomBytes } from 'crypto';

@Injectable()
export class ApiKeysService {
  constructor(private prisma: PrismaService) {}

  private generateApiKey(): string {
    const prefix = 'sk-llm';
    const key = randomBytes(32).toString('base64url');
    return `${prefix}-${key}`;
  }

  async findAll(userId: string, query: ApiKeyQueryDto) {
    const { search, status, page = 1, pageSize = 10 } = query;
    const skip = (page - 1) * pageSize;

    const where: any = { userId };
    if (status) where.status = status;
    if (search) {
      where.name = { contains: search };
    }

    const [total, keys] = await Promise.all([
      this.prisma.apiKey.count({ where }),
      this.prisma.apiKey.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
      }),
    ]);

    return {
      total,
      page,
      pageSize,
      data: keys.map((key) => ({
        ...key,
        key: `${key.key.slice(0, 12)}...${key.key.slice(-4)}`,
      })),
    };
  }

  async findOne(id: string, userId: string) {
    const key = await this.prisma.apiKey.findUnique({
      where: { id },
    });

    if (!key) {
      throw new NotFoundException('API密钥不存在');
    }

    if (key.userId !== userId) {
      throw new ForbiddenException('无权访问此密钥');
    }

    return {
      ...key,
      key: `${key.key.slice(0, 12)}...${key.key.slice(-4)}`,
    };
  }

  async create(userId: string, dto: CreateApiKeyDto) {
    const apiKey = this.generateApiKey();

    return this.prisma.apiKey.create({
      data: {
        name: dto.name,
        key: apiKey,
        permissions: dto.permissions,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : null,
        userId,
      },
    });
  }

  async update(id: string, userId: string, dto: UpdateApiKeyDto) {
    const key = await this.prisma.apiKey.findUnique({ where: { id } });

    if (!key) {
      throw new NotFoundException('API密钥不存在');
    }

    if (key.userId !== userId) {
      throw new ForbiddenException('无权修改此密钥');
    }

    return this.prisma.apiKey.update({
      where: { id },
      data: {
        name: dto.name,
        permissions: dto.permissions,
        status: dto.status,
        expiresAt: dto.expiresAt ? new Date(dto.expiresAt) : undefined,
      },
    });
  }

  async remove(id: string, userId: string) {
    const key = await this.prisma.apiKey.findUnique({ where: { id } });

    if (!key) {
      throw new NotFoundException('API密钥不存在');
    }

    if (key.userId !== userId) {
      throw new ForbiddenException('无权删除此密钥');
    }

    await this.prisma.apiKey.delete({ where: { id } });

    return { message: 'API密钥已删除' };
  }

  async validateKey(key: string) {
    const apiKey = await this.prisma.apiKey.findUnique({
      where: { key },
      include: { user: true },
    });

    if (!apiKey) {
      return null;
    }

    if (apiKey.status !== 'ACTIVE') {
      return null;
    }

    if (apiKey.expiresAt && apiKey.expiresAt < new Date()) {
      await this.prisma.apiKey.update({
        where: { id: apiKey.id },
        data: { status: 'EXPIRED' },
      });
      return null;
    }

    await this.prisma.apiKey.update({
      where: { id: apiKey.id },
      data: { lastUsedAt: new Date() },
    });

    return {
      id: apiKey.id,
      userId: apiKey.userId,
      user: apiKey.user,
      permissions: apiKey.permissions,
    };
  }

  async getUsageStats(id: string, userId: string) {
    const key = await this.prisma.apiKey.findUnique({
      where: { id },
    });

    if (!key) {
      throw new NotFoundException('API密钥不存在');
    }

    if (key.userId !== userId) {
      throw new ForbiddenException('无权访问此密钥');
    }

    const stats = await this.prisma.usageLog.groupBy({
      by: ['model'],
      where: { apiKeyId: id },
      _count: { id: true },
      _sum: { tokens: true, cost: true },
    });

    return stats.map((s) => ({
      model: s.model,
      requests: s._count.id,
      tokens: s._sum.tokens || 0,
      cost: s._sum.cost || 0,
    }));
  }
}
