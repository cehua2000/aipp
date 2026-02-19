import type { VercelRequest, VercelResponse } from '@vercel/node';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ message: 'Method not allowed' });
  }

  try {
    const adminRole = await prisma.role.upsert({
      where: { name: 'admin' },
      update: {},
      create: { name: 'admin', description: '管理员角色' },
    });

    const userRole = await prisma.role.upsert({
      where: { name: 'user' },
      update: {},
      create: { name: 'user', description: '普通用户角色' },
    });

    const hashedPassword = await bcrypt.hash('Admin123!', 10);

    const adminUser = await prisma.user.upsert({
      where: { username: 'admin' },
      update: {},
      create: {
        username: 'admin',
        email: 'admin@example.com',
        password: hashedPassword,
        roles: { connect: [{ id: adminRole.id }] },
      },
    });

    const defaultModels = [
      { name: 'GPT-4', provider: 'OpenAI', type: 'chat', endpoint: 'https://api.openai.com/v1', isFree: false, costPerUse: 10 },
      { name: 'GPT-3.5', provider: 'OpenAI', type: 'chat', endpoint: 'https://api.openai.com/v1', isFree: true, costPerUse: 0 },
      { name: 'Claude-3', provider: 'Anthropic', type: 'chat', endpoint: 'https://api.anthropic.com/v1', isFree: false, costPerUse: 8 },
      { name: 'DALL-E 3', provider: 'OpenAI', type: 'image', endpoint: 'https://api.openai.com/v1', isFree: false, costPerUse: 10 },
      { name: 'Midjourney', provider: 'Midjourney', type: 'image', endpoint: 'https://api.midjourney.com', isFree: false, costPerUse: 15 },
      { name: 'Stable Diffusion', provider: 'Stability', type: 'image', endpoint: 'https://api.stability.ai/v1', isFree: true, costPerUse: 0 },
      { name: 'Sora', provider: 'OpenAI', type: 'video', endpoint: 'https://api.openai.com/v1', isFree: false, costPerUse: 50 },
      { name: 'Runway', provider: 'Runway', type: 'video', endpoint: 'https://api.runway.com/v1', isFree: false, costPerUse: 30 },
    ];

    for (const model of defaultModels) {
      await prisma.model.upsert({
        where: { name: model.name },
        update: {},
        create: model,
      });
    }

    return res.status(200).json({
      message: '数据库初始化成功',
      admin: { username: 'admin', password: 'Admin123!' },
      models: defaultModels.length,
    });
  } catch (error: any) {
    console.error('Init error:', error);
    return res.status(500).json({ message: '初始化失败', error: error.message });
  } finally {
    await prisma.$disconnect();
  }
}
