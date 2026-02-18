import { Test, TestingModule } from '@nestjs/testing';
import { ChatService } from './chat.service';
import { PrismaService } from '../../common/prisma/prisma.service';
import { NotFoundException } from '@nestjs/common';

describe('ChatService', () => {
  let service: ChatService;
  let prisma: PrismaService;

  const mockPrisma = {
    model: {
      findFirst: jest.fn(),
    },
    conversation: {
      findUnique: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
    },
    message: {
      create: jest.fn(),
    },
    usageLog: {
      create: jest.fn(),
    },
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ChatService,
        { provide: PrismaService, useValue: mockPrisma },
      ],
    }).compile();

    service = module.get<ChatService>(ChatService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('chat', () => {
    const chatDto = {
      model: 'gpt-4',
      messages: [{ role: 'user', content: 'Hello' }],
    };

    it('should throw NotFoundException if model not found', async () => {
      mockPrisma.model.findFirst.mockResolvedValue(null);

      await expect(service.chat('user-id', chatDto)).rejects.toThrow(NotFoundException);
    });

    it('should create conversation and return response', async () => {
      mockPrisma.model.findFirst.mockResolvedValue({
        id: 'model-id',
        name: 'gpt-4',
        provider: 'OpenAI',
        endpoint: 'https://api.openai.com/v1',
        apiKey: 'sk-test',
        status: 'ACTIVE',
      });

      mockPrisma.conversation.create.mockResolvedValue({
        id: 'conv-id',
        title: 'Hello',
        userId: 'user-id',
      });

      mockPrisma.message.create.mockResolvedValue({
        id: 'msg-id',
        role: 'assistant',
        content: 'Response content',
        tokens: 10,
        createdAt: new Date(),
      });

      mockPrisma.conversation.update.mockResolvedValue({});
      mockPrisma.usageLog.create.mockResolvedValue({});

      const result = await service.chat('user-id', chatDto);

      expect(result.content).toBeDefined();
      expect(result.conversationId).toBe('conv-id');
    });
  });
});
