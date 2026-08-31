# 求职吐槽社区 — 技术文档

## 1. 项目概述

**求职吐槽社区** 是一款面向求职者的轻量级社区原型，支持吐槽、避坑分享与提问互动。当前为 **React + Vite + Tailwind CSS** 前端单页应用，数据通过 `localStorage` 本地持久化，便于原型验证与后续接入后端。

| 属性 | 说明 |
|------|------|
| 技术栈 | React 18、TypeScript、Vite 6、Tailwind CSS 4 |
| 运行端口 | 8080（`vite.config.ts`） |
| 目标形态 | 移动端 H5（`max-w-md` 居中布局） |
| 数据层 | Mock 种子数据 + Context 状态 + localStorage |

---

## 2. 目录结构

```
src/
├── app/
│   ├── App.tsx                 # 根组件，路由/Tab 切换
│   ├── types.ts                # 领域类型定义
│   ├── context/
│   │   └── AppContext.tsx      # 全局状态与业务逻辑
│   ├── data/
│   │   ├── mockData.ts         # 种子数据
│   │   └── constants.ts        # 用户/存储常量
│   ├── utils/
│   │   ├── validation.ts       # 输入校验与 XSS 基础防护
│   │   └── filters.ts          # 搜索/筛选逻辑
│   └── components/
│       ├── HomePage.tsx        # 首页（搜索 + 情绪标签）
│       ├── RantPage.tsx        # 吐槽广场
│       ├── GuidePage.tsx       # 避坑指南
│       ├── ProfilePage.tsx     # 个人中心
│       ├── PostDetail.tsx      # 帖子详情
│       ├── CreatePostSheet.tsx # 发布弹窗
│       ├── PostCard.tsx        # 帖子卡片
│       ├── CompanyCard.tsx     # 企业卡片
│       ├── BottomNav.tsx       # 底部导航
│       └── ui/                 # shadcn/ui 组件库
├── styles/                     # 全局样式
└── main.tsx                    # 入口
```

---

## 3. 架构设计

```mermaid
flowchart TB
    subgraph UI["UI 层"]
        Home[HomePage]
        Rant[RantPage]
        Guide[GuidePage]
        Profile[ProfilePage]
        Detail[PostDetail]
        Create[CreatePostSheet]
    end

    subgraph State["状态层 AppContext"]
        Posts[posts]
        Comments[comments]
        Likes[likedPostIds / likedCommentIds]
        Saved[savedCompanyIds / usefulCompanyIds]
    end

    subgraph Utils["工具层"]
        Validate[validation.ts]
        Filter[filters.ts]
    end

    subgraph Persist["持久化"]
        LS[(localStorage)]
        Mock[mockData.ts]
    end

    UI --> State
    State --> Validate
    UI --> Filter
    State --> LS
    Mock --> State
```

### 3.1 状态管理（AppContext）

| 状态 | 类型 | 说明 |
|------|------|------|
| `posts` | `Post[]` | 帖子列表 |
| `comments` | `Record<postId, Comment[]>` | 评论，按帖子分组 |
| `likedPostIds` | `Set<string>` | 已点赞帖子 |
| `likedCommentIds` | `Set<string>` | 已点赞评论 |
| `usefulCompanyIds` | `Set<string>` | 标记「有用」的企业 |
| `savedCompanyIds` | `Set<string>` | 收藏的企业 |

**核心 API：**

- `addPost()` — 发布帖子（含校验）
- `addComment()` — 发表评论
- `togglePostLike()` / `toggleCommentLike()` — 点赞切换
- `toggleCompanyUseful()` / `toggleCompanySaved()` — 企业互动
- `getUserStats()` — 个人中心统计

持久化键名：`job-mock-yx-state-v1`（`localStorage`）

---

## 4. 已修复问题清单

### 4.1 功能断链（逻辑漏洞）

| 问题 | 修复方案 |
|------|----------|
| 发布帖子仅 `console.log`，不写入列表 | `CreatePostSheet` 调用 `addPost()` 写入 Context |
| 首页搜索框无过滤效果 | `filterPostsBySearch()` 联动 `searchQuery` |
| 情绪标签按钮无点击逻辑 | 按标签 label 过滤，支持切换/取消 |
| 吐槽广场话题标签无效 | `filterRantPostsByTopic()` 按 hot/absurd/wise/numb 筛选 |
| 评论发送按钮无 handler | `addComment()` + Enter 快捷键 |
| 点赞/收藏状态不持久 | Context + localStorage 双向同步 |
| 个人中心数据写死 | `getUserStats()` 动态计算 |
| 帖子详情引用 stale 对象 | 改用 `postId` 查找，保证列表更新后详情同步 |

### 4.2 安全与健壮性

| 问题 | 修复方案 |
|------|----------|
| 用户输入无校验 | `validation.ts`：长度限制、去 HTML 标签、去控制字符 |
| 敏感数据 console 输出 | 移除 `console.log` |
| 缺失 `fonts.css` 导致构建失败 | 补全占位文件 |
| React 仅 peerDependency | 移入 `dependencies` 保证可安装 |
| 匿名开关非语义化 | 改用 `role="switch"` + `button` |

### 4.3 输入限制

| 字段 | 上限 |
|------|------|
| 标题 | 100 字 |
| 正文 | 2000 字 |
| 评论 | 500 字 |
| 标签 | 最多 5 个 |

---

## 5. 领域模型

```typescript
// Post — 内容卡片
interface Post {
  id: string;
  type: 'rant' | 'guide' | 'question';
  title: string;
  content: string;
  author: string;
  isAnonymous: boolean;
  timestamp: string;
  likes: number;
  comments: number;
  tags: string[];
  company?: string;
}

// Company — 企业避坑
interface Company {
  id: string;
  name: string;
  location: string;
  industry: string;
  riskLevel: 'safe' | 'warning' | 'danger';
  interviewProcess: string;
  salary: string;
  atmosphere: string;
  warning: string;
  useful: number;
  saved: number;
}

// Comment — 评论
interface Comment {
  id: string;
  postId: string;
  author: string;
  isAnonymous: boolean;
  content: string;
  timestamp: string;
  likes: number;
}
```

---

## 6. 页面交互流程

```mermaid
sequenceDiagram
    participant U as 用户
    participant App as App.tsx
    participant Ctx as AppContext
    participant LS as localStorage

    U->>App: 点击发布
    App->>CreatePostSheet: 打开弹窗
    U->>CreatePostSheet: 填写并提交
    CreatePostSheet->>Ctx: addPost()
    Ctx->>Ctx: validate + sanitize
    Ctx->>LS: 持久化
    Ctx-->>HomePage: posts 更新

    U->>App: 点击帖子
    App->>PostDetail: postId → getPostById()
    U->>PostDetail: 发送评论
    PostDetail->>Ctx: addComment()
    Ctx->>LS: 持久化
```

---

## 7. 本地开发

```bash
# 安装依赖
npm install

# 开发模式（http://localhost:8080）
npm run dev

# 生产构建
npm run build
```

> **注意**：需 Node.js >= 18。若 Vite 6 报 `node:fs/promises` 错误，请升级 Node 至 20 LTS。

---

## 8. 后续演进建议

1. **后端 API**：将 Context 替换为 React Query + REST/GraphQL
2. **微信小程序**：`project.config.json` 已存在，可基于 Taro/uni-app 复用业务逻辑
3. **内容审核**：接入敏感词过滤 + 人工审核队列
4. **真实鉴权**：JWT / 微信 OAuth，替换 `CURRENT_USER` 硬编码
5. **举报流程**：`PostDetail` 举报按钮对接工单系统

---

## 9. 相关文档

- [项目实现方案](./IMPLEMENTATION.md)
