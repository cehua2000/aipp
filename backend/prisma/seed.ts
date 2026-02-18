import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据...');

  const permissions = await Promise.all([
    prisma.permission.upsert({
      where: { name: 'user:read' },
      update: {},
      create: { name: 'user:read', resource: 'user', action: 'read', description: '查看用户' },
    }),
    prisma.permission.upsert({
      where: { name: 'user:write' },
      update: {},
      create: { name: 'user:write', resource: 'user', action: 'write', description: '编辑用户' },
    }),
    prisma.permission.upsert({
      where: { name: 'user:delete' },
      update: {},
      create: { name: 'user:delete', resource: 'user', action: 'delete', description: '删除用户' },
    }),
    prisma.permission.upsert({
      where: { name: 'model:read' },
      update: {},
      create: { name: 'model:read', resource: 'model', action: 'read', description: '查看模型' },
    }),
    prisma.permission.upsert({
      where: { name: 'model:write' },
      update: {},
      create: { name: 'model:write', resource: 'model', action: 'write', description: '编辑模型' },
    }),
    prisma.permission.upsert({
      where: { name: 'model:delete' },
      update: {},
      create: { name: 'model:delete', resource: 'model', action: 'delete', description: '删除模型' },
    }),
    prisma.permission.upsert({
      where: { name: 'chat:use' },
      update: {},
      create: { name: 'chat:use', resource: 'chat', action: 'use', description: '使用对话' },
    }),
    prisma.permission.upsert({
      where: { name: 'apikey:read' },
      update: {},
      create: { name: 'apikey:read', resource: 'apikey', action: 'read', description: '查看密钥' },
    }),
    prisma.permission.upsert({
      where: { name: 'apikey:write' },
      update: {},
      create: { name: 'apikey:write', resource: 'apikey', action: 'write', description: '管理密钥' },
    }),
  ]);

  console.log(`创建了 ${permissions.length} 个权限`);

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

  console.log('创建了角色');

  await prisma.rolePermission.deleteMany({
    where: { roleId: adminRole.id },
  });

  await prisma.rolePermission.createMany({
    data: permissions.map((p) => ({
      roleId: adminRole.id,
      permissionId: p.id,
    })),
  });

  await prisma.rolePermission.deleteMany({
    where: { roleId: userRole.id },
  });

  const userPermissions = permissions.filter(
    (p) => ['chat:use', 'apikey:read', 'apikey:write', 'model:read'].includes(p.name),
  );

  await prisma.rolePermission.createMany({
    data: userPermissions.map((p) => ({
      roleId: userRole.id,
      permissionId: p.id,
    })),
  });

  console.log('分配了角色权限');

  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  const adminUser = await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      status: 'ACTIVE',
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: {
        userId: adminUser.id,
        roleId: adminRole.id,
      },
    },
    update: {},
    create: {
      userId: adminUser.id,
      roleId: adminRole.id,
    },
  });

  console.log('创建了管理员账户: admin / Admin123!');

  const models = await Promise.all([
    prisma.model.upsert({
      where: { name_provider: { name: 'gpt-4', provider: 'OpenAI' } },
      update: {},
      create: {
        name: 'gpt-4',
        provider: 'OpenAI',
        endpoint: 'https://api.openai.com/v1',
        apiKey: 'sk-mock-key-for-demo',
        config: JSON.stringify({ temperature: 0.7, max_tokens: 4096 }),
        pricing: JSON.stringify({ input: 0.03, output: 0.06 }),
        capabilities: 'chat,code,reasoning',
        status: 'ACTIVE',
      },
    }),
    prisma.model.upsert({
      where: { name_provider: { name: 'gpt-3.5-turbo', provider: 'OpenAI' } },
      update: {},
      create: {
        name: 'gpt-3.5-turbo',
        provider: 'OpenAI',
        endpoint: 'https://api.openai.com/v1',
        apiKey: 'sk-mock-key-for-demo',
        config: JSON.stringify({ temperature: 0.7, max_tokens: 4096 }),
        pricing: JSON.stringify({ input: 0.0015, output: 0.002 }),
        capabilities: 'chat,code',
        status: 'ACTIVE',
      },
    }),
    prisma.model.upsert({
      where: { name_provider: { name: 'claude-3-opus', provider: 'Anthropic' } },
      update: {},
      create: {
        name: 'claude-3-opus',
        provider: 'Anthropic',
        endpoint: 'https://api.anthropic.com/v1',
        apiKey: 'sk-mock-key-for-demo',
        config: JSON.stringify({ temperature: 0.7, max_tokens: 4096 }),
        pricing: JSON.stringify({ input: 0.015, output: 0.075 }),
        capabilities: 'chat,code,reasoning',
        status: 'ACTIVE',
      },
    }),
    prisma.model.upsert({
      where: { name_provider: { name: '文心一言', provider: 'Baidu' } },
      update: {},
      create: {
        name: '文心一言',
        provider: 'Baidu',
        endpoint: 'https://aip.baidubce.com/rpc/2.0/ai_custom/v1',
        apiKey: 'mock-key-for-demo',
        config: JSON.stringify({ temperature: 0.7 }),
        pricing: JSON.stringify({ input: 0.004, output: 0.008 }),
        capabilities: 'chat',
        status: 'ACTIVE',
      },
    }),
    prisma.model.upsert({
      where: { name_provider: { name: '通义千问', provider: 'Alibaba' } },
      update: {},
      create: {
        name: '通义千问',
        provider: 'Alibaba',
        endpoint: 'https://dashscope.aliyuncs.com/api/v1',
        apiKey: 'mock-key-for-demo',
        config: JSON.stringify({ temperature: 0.7 }),
        pricing: JSON.stringify({ input: 0.002, output: 0.006 }),
        capabilities: 'chat,code',
        status: 'ACTIVE',
      },
    }),
  ]);

  console.log(`创建了 ${models.length} 个模型`);

  console.log('数据初始化完成！');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
