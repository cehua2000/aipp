import { Test, TestingModule } from '@nestjs/testing';
import { ModelsService } from './models.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NotFoundException, ConflictException } from '@nestjs/common';

describe('ModelsService', () => {
  let service: ModelsService;
  let prisma: PrismaService;

  const mockPrisma = {
    model: {
      findMany: jest.fn(),
      findUnique: jest.fn(),
      findFirst: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      count: jest.fn(),
      groupBy: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ModelsService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ModelsService>(ModelsService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('should return paginated models', async () => {
      const mockModels = [
        { id: '1', name: 'gpt-4', provider: 'OpenAI', status: 'ACTIVE' },
        { id: '2', name: 'claude-3', provider: 'Anthropic', status: 'ACTIVE' },
      ];

      mockPrisma.model.count.mockResolvedValue(2);
      mockPrisma.model.findMany.mockResolvedValue(mockModels);

      const result = await service.findAll({ page: 1, pageSize: 10 });

      expect(result.total).toBe(2);
      expect(result.data.length).toBe(2);
    });
  });

  describe('findOne', () => {
    it('should return a model by id', async () => {
      const mockModel = {
        id: '1',
        name: 'gpt-4',
        provider: 'OpenAI',
        status: 'ACTIVE',
      };

      mockPrisma.model.findUnique.mockResolvedValue(mockModel);

      const result = await service.findOne('1');

      expect(result.name).toBe('gpt-4');
    });

    it('should throw NotFoundException if model not found', async () => {
      mockPrisma.model.findUnique.mockResolvedValue(null);

      await expect(service.findOne('non-existent')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    const createDto = {
      name: 'gpt-4',
      provider: 'OpenAI',
      endpoint: 'https://api.openai.com/v1',
      apiKey: 'sk-test',
    };

    it('should create a new model', async () => {
      mockPrisma.model.findFirst.mockResolvedValue(null);
      mockPrisma.model.create.mockResolvedValue({
        id: '1',
        ...createDto,
        status: 'ACTIVE',
      });

      const result = await service.create(createDto);

      expect(result.name).toBe('gpt-4');
    });

    it('should throw ConflictException if model exists', async () => {
      mockPrisma.model.findFirst.mockResolvedValue({
        id: 'existing',
        name: 'gpt-4',
        provider: 'OpenAI',
      });

      await expect(service.create(createDto)).rejects.toThrow(ConflictException);
    });
  });

  describe('remove', () => {
    it('should delete a model', async () => {
      mockPrisma.model.findUnique.mockResolvedValue({
        id: '1',
        name: 'gpt-4',
      });
      mockPrisma.model.delete.mockResolvedValue({});

      const result = await service.remove('1');

      expect(result.message).toBe('模型已删除');
    });

    it('should throw NotFoundException if model not found', async () => {
      mockPrisma.model.findUnique.mockResolvedValue(null);

      await expect(service.remove('non-existent')).rejects.toThrow(NotFoundException);
    });
  });
});
