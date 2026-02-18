import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const permissions = await Promise.all([
    prisma.permission.upsert({ where: { name: 'user:read' }, update: {}, create: { name: 'user:read', resource: 'user', action: 'read', description: '查看用户' } }),
    prisma.permission.upsert({ where: { name: 'user:write' }, update: {}, create: { name: 'user:write', resource: 'user', action: 'write', description: '编辑用户' } }),
    prisma.permission.upsert({ where: { name: 'user:delete' }, update: {}, create: { name: 'user:delete', resource: 'user', action: 'delete', description: '删除用户' } }),
    prisma.permission.upsert({ where: { name: 'model:read' }, update: {}, create: { name: 'model:read', resource: 'model', action: 'read', description: '查看模型' } }),
    prisma.permission.upsert({ where: { name: 'model:write' }, update: {}, create: { name: 'model:write', resource: 'model', action: 'write', description: '编辑模型' } }),
    prisma.permission.upsert({ where: { name: 'model:delete' }, update: {}, create: { name: 'model:delete', resource: 'model', action: 'delete', description: '删除模型' } }),
    prisma.permission.upsert({ where: { name: 'apikey:read' }, update: {}, create: { name: 'apikey:read', resource: 'apikey', action: 'read', description: '查看API密钥' } }),
    prisma.permission.upsert({ where: { name: 'apikey:write' }, update: {}, create: { name: 'apikey:write', resource: 'apikey', action: 'write', description: '编辑API密钥' } }),
  ]);

  const adminRole = await prisma.role.upsert({
    where: { name: 'admin' },
    update: {},
    create: {
      name: 'admin',
      description: '管理员角色',
      permissions: { connect: permissions.map(p => ({ id: p.id })) },
    },
  });

  const userRole = await prisma.role.upsert({
    where: { name: 'user' },
    update: {},
    create: { name: 'user', description: '普通用户角色' },
  });

  const hashedPassword = await bcrypt.hash('Admin123!', 10);

  await prisma.user.upsert({
    where: { username: 'admin' },
    update: {},
    create: {
      username: 'admin',
      email: 'admin@example.com',
      password: hashedPassword,
      roles: { connect: [{ id: adminRole.id }] },
    },
  });

  console.log('Seed completed!');
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
