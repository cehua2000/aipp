import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../common/prisma/prisma.service';
import { CreateModelDto, UpdateModelDto, ModelQueryDto } from './dto/models.dto';

@Injectable()
export class ModelsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: ModelQueryDto) {
    const { provider, status, search, page = 1, pageSize = 10 } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (provider) where.provider = provider;
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { provider: { contains: search } },
      ];
    }

    const [total, models] = await Promise.all([
      this.prisma.model.count({ where }),
      this.prisma.model.findMany({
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
      data: models.map((model) => ({
        ...model,
        apiKey: model.apiKey ? `${model.apiKey.slice(0, 8)}...` : null,
      })),
    };
  }

  async findOne(id: string) {
    const model = await this.prisma.model.findUnique({
      where: { id },
    });

    if (!model) {
      throw new NotFoundException('模型不存在');
    }

    return {
      ...model,
      apiKey: model.apiKey ? `${model.apiKey.slice(0, 8)}...` : null,
    };
  }

  async create(dto: CreateModelDto) {
    const existingModel = await this.prisma.model.findFirst({
      where: {
        name: dto.name,
        provider: dto.provider,
      },
    });

    if (existingModel) {
      throw new ConflictException('该模型已存在');
    }

    return this.prisma.model.create({
      data: dto,
    });
  }

  async update(id: string, dto: UpdateModelDto) {
    const model = await this.prisma.model.findUnique({ where: { id } });

    if (!model) {
      throw new NotFoundException('模型不存在');
    }

    return this.prisma.model.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    const model = await this.prisma.model.findUnique({ where: { id } });

    if (!model) {
      throw new NotFoundException('模型不存在');
    }

    await this.prisma.model.delete({ where: { id } });

    return { message: '模型已删除' };
  }

  async checkHealth(id: string) {
    const model = await this.prisma.model.findUnique({ where: { id } });

    if (!model) {
      throw new NotFoundException('模型不存在');
    }

    const startTime = Date.now();
    let isHealthy = false;
    let responseTime = 0;
    let errorMessage = '';

    try {
      const response = await fetch(`${model.endpoint}/models`, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${model.apiKey}`,
        },
        signal: AbortSignal.timeout(10000),
      });

      responseTime = Date.now() - startTime;
      isHealthy = response.ok;

      if (!response.ok) {
        errorMessage = `HTTP ${response.status}`;
      }
    } catch (error: any) {
      responseTime = Date.now() - startTime;
      errorMessage = error.message || '连接失败';
    }

    return {
      modelId: id,
      modelName: model.name,
      isHealthy,
      responseTime,
      errorMessage,
      checkedAt: new Date(),
    };
  }

  async getProviders() {
    const providers = await this.prisma.model.groupBy({
      by: ['provider'],
      _count: {
        id: true,
      },
    });

    return providers.map((p) => ({
      name: p.provider,
      count: p._count.id,
    }));
  }

  async getActiveModels() {
    return this.prisma.model.findMany({
      where: { status: 'ACTIVE' },
      select: {
        id: true,
        name: true,
        provider: true,
        capabilities: true,
      },
    });
  }
}
