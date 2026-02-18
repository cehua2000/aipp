# 大模型集成平台

一个企业级的大语言模型（LLM）集成管理平台，提供统一的模型接入、管理和调用服务。

## 功能特性

- 🔐 **用户认证** - JWT认证、角色权限管理
- 🤖 **模型管理** - 多模型接入、健康检查、状态管理
- 🔑 **API密钥** - 密钥生成、权限控制、使用统计
- 💬 **对话服务** - 多轮对话、流式响应、Markdown渲染
- 📊 **仪表盘** - 使用统计、数据可视化
- 📜 **历史记录** - 会话管理、搜索导出

## 技术栈

### 后端
- Node.js 18+
- NestJS 10
- Prisma ORM
- SQLite / PostgreSQL
- JWT + Passport

### 前端
- React 18
- TypeScript
- Vite
- Ant Design 5.x
- Zustand

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
# 后端
cd backend
npm install

# 前端
cd frontend
npm install
```

### 数据库初始化

```bash
cd backend
npx prisma generate
npx prisma migrate dev --name init
npm run seed
```

### 启动服务

```bash
# 启动后端服务 (端口 3001)
cd backend
npm run start:dev

# 启动前端服务 (端口 5173)
cd frontend
npm run dev
```

### 访问应用

- 前端地址: http://localhost:5173
- API文档: http://localhost:3001/api/docs

### 默认账户

- 用户名: `admin`
- 密码: `Admin123!`

## 项目结构

```
llm-platform/
├── backend/                    # 后端服务
│   ├── prisma/                 # 数据库
│   │   ├── schema.prisma       # 数据模型
│   │   └── seed.ts             # 初始数据
│   ├── src/
│   │   ├── common/             # 公共模块
│   │   ├── modules/            # 业务模块
│   │   │   ├── auth/           # 认证模块
│   │   │   ├── users/          # 用户管理
│   │   │   ├── models/         # 模型管理
│   │   │   ├── api-keys/       # API密钥
│   │   │   ├── chat/           # 对话服务
│   │   │   └── conversations/  # 会话管理
│   │   ├── app.module.ts
│   │   └── main.ts
│   └── package.json
├── frontend/                   # 前端应用
│   ├── src/
│   │   ├── components/         # 组件
│   │   ├── pages/              # 页面
│   │   ├── services/           # API服务
│   │   ├── stores/             # 状态管理
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
└── docs/                       # 文档
```

## API接口

### 认证接口

| 方法 | 路径 | 描述 |
|-----|------|-----|
| POST | /api/auth/register | 用户注册 |
| POST | /api/auth/login | 用户登录 |
| GET | /api/auth/profile | 获取用户信息 |

### 模型接口

| 方法 | 路径 | 描述 |
|-----|------|-----|
| GET | /api/models | 获取模型列表 |
| GET | /api/models/active | 获取可用模型 |
| POST | /api/models | 创建模型 |
| PUT | /api/models/:id | 更新模型 |
| DELETE | /api/models/:id | 删除模型 |
| GET | /api/models/:id/health | 健康检查 |

### 对话接口

| 方法 | 路径 | 描述 |
|-----|------|-----|
| POST | /api/chat/completions | 发送对话 |
| GET | /api/chat/stream | 流式对话 |

### 会话接口

| 方法 | 路径 | 描述 |
|-----|------|-----|
| GET | /api/conversations | 获取会话列表 |
| GET | /api/conversations/:id | 获取会话详情 |
| DELETE | /api/conversations/:id | 删除会话 |

### API密钥接口

| 方法 | 路径 | 描述 |
|-----|------|-----|
| GET | /api/api-keys | 获取密钥列表 |
| POST | /api/api-keys | 创建密钥 |
| DELETE | /api/api-keys/:id | 删除密钥 |

## 配置说明

### 环境变量

创建 `backend/.env` 文件：

```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=3001
```

## 测试

```bash
# 后端单元测试
cd backend
npm run test

# 测试覆盖率
npm run test:cov
```

## 生产部署

### 构建前端

```bash
cd frontend
npm run build
```

### 构建后端

```bash
cd backend
npm run build
```

### Docker部署

```bash
docker-compose up -d
```

## 许可证

MIT License
