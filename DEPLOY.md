# AI创作平台部署指南

## 架构说明

- **前端**: 部署到 Vercel（免费，自动CDN）
- **后端**: 部署到云服务器（阿里云、腾讯云等）

---

## 一、前端部署到 Vercel

### 1. 准备工作

1. 注册 [Vercel](https://vercel.com) 账号
2. 安装 Vercel CLI（可选）
   ```bash
   npm i -g vercel
   ```

### 2. 部署步骤

#### 方式一：通过 GitHub（推荐）

1. 将代码推送到 GitHub
2. 登录 Vercel，点击 "New Project"
3. 导入 GitHub 仓库
4. 设置：
   - **Root Directory**: `frontend`
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. 添加环境变量：
   - `VITE_API_URL` = `https://你的后端域名/api`
6. 点击 Deploy

#### 方式二：通过 CLI

```bash
cd frontend
vercel --prod
```

### 3. 配置自定义域名

1. 在 Vercel 项目设置中添加域名
2. 按提示配置 DNS 解析

---

## 二、后端部署到云服务器

### 1. 服务器要求

- 系统：Ubuntu 20.04+ 或 CentOS 7+
- 配置：2核4G 以上
- 端口：3001

### 2. 安装 Node.js

```bash
# Ubuntu
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt-get install -y nodejs

# CentOS
curl -fsSL https://rpm.nodesource.com/setup_18.x | sudo bash -
sudo yum install -y nodejs
```

### 3. 安装 PM2

```bash
sudo npm install -g pm2
```

### 4. 部署后端

```bash
# 创建目录
mkdir -p /var/www/ai-platform
cd /var/www/ai-platform

# 上传代码（使用 scp 或 git clone）
git clone <your-repo> .

# 安装依赖
cd backend
npm install

# 生成 Prisma 客户端
npx prisma generate

# 创建数据库
npx prisma db push

# 运行种子数据
npm run seed

# 构建生产版本
npm run build

# 启动服务
pm2 start dist/main.js --name ai-platform-api

# 设置开机自启
pm2 startup
pm2 save
```

### 5. 配置 Nginx 反向代理

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://127.0.0.1:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

### 6. 配置 HTTPS（使用 Let's Encrypt）

```bash
# 安装 Certbot
sudo apt install certbot python3-certbot-nginx

# 获取证书
sudo certbot --nginx -d api.yourdomain.com

# 自动续期
sudo certbot renew --dry-run
```

---

## 三、Docker 部署（可选）

### 1. 安装 Docker

```bash
curl -fsSL https://get.docker.com | sh
```

### 2. 部署

```bash
cd ai-platform

# 构建并启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f
```

---

## 四、环境变量配置

### 后端环境变量

创建 `/var/www/ai-platform/backend/.env`：

```env
NODE_ENV=production
PORT=3001
DATABASE_URL=file:/var/www/ai-platform/backend/data/prod.db
JWT_SECRET=your-super-secret-jwt-key-change-this
JWT_EXPIRES_IN=7d

# AI API Keys（按需配置）
OPENAI_API_KEY=sk-xxx
ANTHROPIC_API_KEY=sk-ant-xxx
```

### 前端环境变量（Vercel）

在 Vercel 项目设置中添加：

```
VITE_API_URL=https://api.yourdomain.com/api
```

---

## 五、数据库备份

```bash
# 创建备份脚本
cat > /var/www/ai-platform/backup.sh << 'EOF'
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/var/www/ai-platform/backups"
mkdir -p $BACKUP_DIR
cp /var/www/ai-platform/backend/data/prod.db $BACKUP_DIR/prod_$DATE.db
# 保留最近7天的备份
find $BACKUP_DIR -name "*.db" -mtime +7 -delete
EOF

chmod +x /var/www/ai-platform/backup.sh

# 添加定时任务（每天凌晨3点备份）
crontab -e
# 添加：
0 3 * * * /var/www/ai-platform/backup.sh
```

---

## 六、监控和日志

### PM2 监控

```bash
# 查看状态
pm2 status

# 查看日志
pm2 logs ai-platform-api

# 监控面板
pm2 monit
```

### 日志轮转

PM2 自动处理日志轮转，也可以手动配置：

```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

---

## 七、常见问题

### 1. 前端无法连接后端

- 检查 CORS 配置
- 确认后端服务正常运行
- 检查防火墙端口是否开放

### 2. 数据库错误

```bash
# 重置数据库
npx prisma migrate reset
```

### 3. 内存不足

```bash
# 增加 Node.js 内存限制
pm2 start dist/main.js --name ai-platform-api --node-args="--max-old-space-size=2048"
```

---

## 八、更新部署

### 前端更新

```bash
# Vercel 会自动部署 GitHub 推送的更新
git push origin main
```

### 后端更新

```bash
cd /var/www/ai-platform/backend
git pull
npm install
npx prisma generate
npm run build
pm2 restart ai-platform-api
```

---

## 九、联系方式

如有问题，请联系技术支持。
