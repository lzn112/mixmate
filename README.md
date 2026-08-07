# MixMate 智能调酒助手 🍸

面向中文用户的鸡尾酒配方与智能推荐网站。输入你已有的材料，系统推荐当前可以制作的鸡尾酒。

## 功能说明

- **首页** - 快捷材料选择、风味偏好、热门推荐、新手推荐、低酒精推荐
- **配方库** `/cocktails` - 按基酒/口味/难度/制作方式筛选，关键词搜索
- **配方详情** `/cocktails/[slug]` - 完整材料、制作步骤、风味标签、历史故事
- **我的酒柜** `/my-bar` - 添加/删除材料、按分类查看、标记常用
- **智能推荐** `/recommend` - 基于规则算法的材料匹配推荐
- **收藏** `/favorites` - 收藏/取消收藏配方
- **管理后台** `/admin` - 统计概览、配方管理入口

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 15 (App Router) |
| 语言 | TypeScript |
| 样式 | Tailwind CSS 4 |
| 数据库 | SQLite (开发) / PostgreSQL (生产) |
| ORM | Prisma |
| 校验 | Zod |
| 图标 | Lucide Icons |
| 测试 | Vitest |
| 包管理 | pnpm |

## 环境要求

- Node.js >= 18
- pnpm >= 9

## 项目结构

```
src/
├── app/               # Next.js App Router 页面
│   ├── page.tsx       # 首页
│   ├── cocktails/     # 配方库 & 详情
│   ├── my-bar/        # 我的酒柜
│   ├── recommend/     # 推荐结果
│   ├── favorites/     # 收藏
│   ├── admin/         # 管理后台
│   └── api/           # API 路由
├── components/         # 通用组件
├── services/           # 业务逻辑层
├── lib/                # 工具函数
├── schemas/            # Zod 校验
├── types/              # TypeScript 类型
├── agent-tools/        # AI Agent 工具接口
└── config/             # 配置
prisma/
├── schema.prisma       # 数据库模型
└── seed.ts             # 种子数据 (32 款配方)
```

## 安装与启动

```bash
# 1. 安装依赖
pnpm install

# 2. 配置环境变量
cp .env.example .env
# 开发模式默认使用 SQLite，无需额外配置

# 3. 生成 Prisma Client
pnpm prisma generate

# 4. 运行数据库迁移
pnpm prisma migrate dev

# 5. 导入种子数据 (30+ 经典鸡尾酒配方)
pnpm prisma db seed

# 6. 启动开发服务器
pnpm dev

# 访问 http://localhost:3000
```

## 数据库说明

### 开发模式 (SQLite)

默认使用 SQLite，数据库文件存储在 `prisma/dev.db`，开箱即用。

### 生产模式 (PostgreSQL)

如需切换到 PostgreSQL：

1. 修改 `prisma/schema.prisma`:
```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
  directUrl = env("DIRECT_URL")
}
```

2. 更新 `.env`:
```
DATABASE_URL="postgresql://user:password@localhost:5432/mixmate"
DIRECT_URL="postgresql://user:password@localhost:5432/mixmate"
```

3. 重新迁移：
```bash
pnpm prisma migrate dev
pnpm prisma db seed
```

## 管理员设置

开发模式下默认用户具有管理员权限。

生产模式下，通过 Supabase Auth 或直接修改数据库设置角色:
```sql
UPDATE User SET role = 'ADMIN' WHERE email = 'your-email@example.com';
```

## 鉴权说明

开发模式 (`NEXT_PUBLIC_DEV_MODE=true`) 使用匿名用户，跳过 Supabase Auth，所有接口自动拥有管理员权限。

生产环境需要配置 Supabase Auth:
```
NEXT_PUBLIC_SUPABASE_URL="https://xxx.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
```

## 命令速查

```bash
pnpm dev              # 启动开发服务器
pnpm build            # 生产构建
pnpm start            # 启动生产服务
pnpm test             # 运行测试 (watch)
pnpm test:run         # 运行测试 (单次)
pnpm lint             # 代码检查
pnpm prisma studio    # 打开 Prisma 数据浏览器
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/cocktails` | 配方列表 (支持筛选) |
| GET | `/api/cocktails/[slug]` | 配方详情 |
| GET | `/api/ingredients` | 原料列表 |
| POST | `/api/recommendations` | 智能推荐 |
| GET/POST/PUT/DELETE | `/api/my-bar` | 酒柜管理 |
| GET/POST/DELETE | `/api/favorites` | 收藏管理 |

统一响应格式:
```json
{
  "success": true,
  "data": { ... },
  "error": { "code": "...", "message": "..." }
}
```

## 推荐算法说明

第一版使用确定性规则算法，总分 100 分：
- 材料匹配度: 50 分
- 口味匹配度: 20 分
- 酒精度匹配度: 10 分
- 工具匹配度: 10 分
- 制作难度: 5 分
- 用户偏好: 5 分

匹配类型: FULL_MATCH / SUBSTITUTION_MATCH / MISSING_ONE / MISSING_TWO / NOT_RECOMMENDED
