# 求职吐槽社区 — 项目实现方案

## 一、背景与目标

本项目为 **求职吐槽社区** 的前端原型，帮助求职者在匿名/实名环境下分享面试经历、企业避坑信息与求职提问。本次改造目标：

1. **修复功能断链**：让发布、搜索、筛选、评论、点赞、收藏等交互真正可用
2. **补齐关联逻辑**：统一状态管理，保证各页面数据一致
3. **增强安全性**：输入校验、基础 XSS 防护、移除调试输出
4. **可演进架构**：为接入后端 API 预留清晰分层

---

## 二、现状分析

### 2.1 改造前主要问题

```
┌─────────────────────────────────────────────────────────┐
│  问题类型          │  具体表现                          │
├─────────────────────────────────────────────────────────┤
│  状态孤岛          │  各组件直接读 mockData，互不同步    │
│  交互空壳          │  按钮/UI 存在但 onClick 未实现     │
│  数据不持久        │  刷新页面丢失用户操作               │
│  输入无防护        │  无长度限制、无 sanitization        │
│  构建缺陷          │  fonts.css 缺失、react 依赖不完整   │
└─────────────────────────────────────────────────────────┘
```

### 2.2 技术选型理由

| 方案 | 选择 | 原因 |
|------|------|------|
| 状态管理 | React Context | 原型规模小，无需 Redux；后续可平滑迁移 |
| 持久化 | localStorage | 零后端依赖，快速验证 UX |
| 样式 | Tailwind CSS 4 | 已有 shadcn/ui 组件，保持一致 |
| 校验 | 自研 utils | 轻量、无额外依赖 |

---

## 三、实现方案

### 3.1 分层架构

```
┌──────────────────────────────────────────┐
│              Presentation Layer           │
│  HomePage / RantPage / PostDetail / ...   │
├──────────────────────────────────────────┤
│              Application Layer            │
│  AppContext (业务逻辑 + 状态变更)          │
├──────────────────────────────────────────┤
│              Domain Layer                 │
│  types.ts / mockData.ts / constants.ts    │
├──────────────────────────────────────────┤
│              Infrastructure Layer         │
│  validation.ts / filters.ts / localStorage│
└──────────────────────────────────────────┘
```

### 3.2 核心模块实现

#### 模块 A：全局状态（AppContext）

**职责：**
- 统一管理 posts、comments、likes、saved
- 提供 CRUD 与 toggle 方法
- 自动同步 localStorage

**关键设计：**
- 初始化时优先读取 localStorage，fallback 到 mockData
- Set 类型序列化为数组存储
- 所有写操作经 validation 层

#### 模块 B：输入校验（validation.ts）

**职责：**
- 去除 HTML 标签（防 XSS）
- 去除控制字符
- 长度校验（标题 100 / 正文 2000 / 评论 500）

#### 模块 C：筛选器（filters.ts）

| 函数 | 用途 |
|------|------|
| `filterPostsBySearch` | 首页关键词搜索 |
| `filterPostsByEmotionLabel` | 情绪标签筛选 |
| `filterPostsByType` | 按类型（rant/guide/question） |
| `filterRantPostsByTopic` | 吐槽广场话题（热度/离谱/清醒/麻了） |

#### 模块 D：页面改造清单

| 组件 | 改造内容 |
|------|----------|
| `App.tsx` | 引入 AppProvider；详情页用 postId 查 post |
| `HomePage` | 搜索 + 情绪标签过滤 |
| `RantPage` | 话题标签过滤 + 默认类型 rant 发布 |
| `CreatePostSheet` | 真实发布 + 字数统计 + 避坑企业名 |
| `PostDetail` | 评论提交/点赞/分享 |
| `CompanyCard` | 有用/收藏 toggle + 分享 |
| `ProfilePage` | 动态统计 |

---

## 四、数据流设计

### 4.1 发布帖子

```
用户输入 → validatePostInput → sanitizeText → addPost
    → setPosts([newPost, ...prev]) → useEffect → localStorage
    → HomePage/RantPage 自动 re-render
```

### 4.2 发表评论

```
用户输入 → validateCommentInput → addComment
    → comments[postId].push(newComment)
    → posts[postId].comments += 1
    → localStorage 同步
```

### 4.3 点赞逻辑

```
togglePostLike(postId)
    → likedPostIds toggle
    → posts[postId].likes ± 1
    → 防重复：Set 保证同一用户只计一次
```

---

## 五、安全方案

### 5.1 前端防护（当前已实现）

| 措施 | 实现 |
|------|------|
| XSS 基础防护 | 剥离 `<tag>` 与控制字符 |
| 长度限制 | maxLength + 服务端式校验函数 |
| 无调试泄露 | 移除 console.log |
| React 默认转义 | 文本渲染不经 dangerouslySetInnerHTML |

### 5.2 上线前需补充（后端阶段）

- [ ] 敏感词过滤（政治、人身攻击、诽谤）
- [ ] 频率限制（发帖/评论 cooldown）
- [ ] 内容审核队列（UGC 人工复核）
- [ ] HTTPS + CSP Header
- [ ] 用户鉴权与权限控制

---

## 六、部署方案

### 6.1 当前（静态部署）

```bash
npm run build
# 产物目录 dist/，可部署至：
# - Vercel / Netlify / GitHub Pages
# - Nginx 静态托管
# - 微信 H5 内嵌 WebView
```

### 6.2 推荐生产架构（下一阶段）

```mermaid
flowchart LR
    Client[React SPA] --> CDN[CDN / Nginx]
    Client --> API[REST API]
    API --> DB[(PostgreSQL)]
    API --> Redis[(Redis Cache)]
    API --> OSS[对象存储]
    API --> Audit[内容审核服务]
```

---

## 七、里程碑规划

| 阶段 | 内容 | 状态 |
|------|------|------|
| **P0 原型修复** | Context + localStorage + 交互补全 | ✅ 已完成 |
| **P1 后端接入** | 用户登录、帖子 CRUD API、分页 | 待开发 |
| **P2 小程序** | Taro 迁移 / 微信登录 | 待开发 |
| **P3 运营能力** | 举报、审核、推送、数据统计 | 待开发 |

---

## 八、测试验证清单

- [ ] 首页搜索「面试」能过滤帖子
- [ ] 点击情绪标签「被 HR 气到了」只显示相关帖
- [ ] 吐槽广场切换话题标签列表变化
- [ ] 发布新帖后首页/吐槽页立即可见
- [ ] 刷新页面后新帖、评论、点赞状态保留
- [ ] 帖子详情发送评论后计数 +1
- [ ] 企业卡片「有用」「收藏」可切换且个人中心统计更新
- [ ] 超长标题/正文被拦截并提示
- [ ] 输入 `<script>` 标签被剥离

---

## 九、文件变更摘要

| 文件 | 变更类型 |
|------|----------|
| `src/app/context/AppContext.tsx` | 新增 |
| `src/app/utils/validation.ts` | 新增 |
| `src/app/utils/filters.ts` | 新增 |
| `src/app/data/constants.ts` | 新增 |
| `src/styles/fonts.css` | 新增 |
| `src/app/App.tsx` | 重构 |
| `src/app/components/*.tsx` | 6 个组件改造 |
| `package.json` | react 依赖修正 |
| `docs/TECHNICAL.md` | 新增 |
| `docs/IMPLEMENTATION.md` | 新增 |

---

## 十、总结

本次改造将「纯 UI 原型」升级为「可交互、可持久化的功能原型」。核心思路是 **单一数据源（AppContext）+ 工具层分离 + localStorage 持久化**，在不引入后端的前提下打通全部主流程，并为后续 API 接入保留了清晰的分层边界。
