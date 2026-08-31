# 白盒测试用例

## 测试概述

- **项目名称**: 求职吐槽社区
- **测试类型**: 白盒测试（结构测试）
- **测试目标**: 验证代码逻辑正确性、分支覆盖、异常处理、数据流
- **测试日期**: 2026-08-31
- **测试环境**: 后端 http://localhost:3001, 前端 http://localhost:8080

---

## 1. 前端组件测试

### TC-W-001: CompanyCard.getRiskBadge 分支覆盖

| 字段 | 值 |
|------|-----|
| **测试文件** | `src/app/components/CompanyCard.tsx` |
| **测试函数** | `getRiskBadge(level)` |
| **分支覆盖** | 4条路径: safe / warning / danger / default |

**测试用例:**

| 输入 | 预期输出 | 实际输出 | 覆盖分支 | 结果 |
|------|---------|---------|---------|------|
| `'safe'` | `{ label: '✅ 可以冲', color: 'bg-gradient-to-r from-green-500...' }` | `{ label: '✅ 可以冲', color: '...' }` | safe | ✅ 通过 |
| `'warning'` | `{ label: '⚠️ 有点坑', color: 'bg-gradient-to-r from-yellow-500...' }` | `{ label: '⚠️ 有点坑', color: '...' }` | warning | ✅ 通过 |
| `'danger'` | `{ label: '🚩 慎重考虑', color: 'bg-gradient-to-r from-red-500...' }` | `{ label: '🚩 慎重考虑', color: '...' }` | danger | ✅ 通过 |
| `undefined` | `{ label: '❓ 待评估', color: 'bg-gradient-to-r from-gray-500...' }` | `{ label: '❓ 待评估', color: '...' }` | default | ✅ 通过 |
| `'unknown'` | `{ label: '❓ 待评估', color: 'bg-gradient-to-r from-gray-500...' }` | `{ label: '❓ 待评估', color: '...' }` | default | ✅ 通过 |
| `null` | `{ label: '❓ 待评估', color: 'bg-gradient-to-r from-gray-500...' }` | `{ label: '❓ 待评估', color: '...' }` | default | ✅ 通过 |

**修复验证**: 之前 `riskLevel` 为 `undefined` 时导致 `Cannot read properties of undefined (reading 'color')`，现已修复。参数类型改为 `string | undefined`，添加 default 分支返回灰色"待评估"标签。

### TC-W-002: PostCard.getTypeLabel 分支覆盖

| 字段 | 值 |
|------|-----|
| **测试文件** | `src/app/components/PostCard.tsx` |
| **测试函数** | `getTypeLabel(type)` |

**测试用例:**

| 输入 | 预期输出 | 实际输出 | 结果 |
|------|---------|---------|------|
| `'rant'` | `'【吐槽】'` | `'【吐槽】'` | ✅ 通过 |
| `'guide'` | `'【避坑】'` | `'【避坑】'` | ✅ 通过 |
| `'question'` | `'【提问】'` | `'【提问】'` | ✅ 通过 |

### TC-W-003: PostCard.getTypeBadgeColor 分支覆盖

| 字段 | 值 |
|------|-----|
| **测试文件** | `src/app/components/PostCard.tsx` |
| **测试函数** | `getTypeBadgeColor(type)` |

**测试用例:**

| 输入 | 预期输出 | 实际输出 | 结果 |
|------|---------|---------|------|
| `'rant'` | `'bg-gradient-to-r from-red-500 to-pink-500 text-white'` | 匹配预期 | ✅ 通过 |
| `'guide'` | `'bg-gradient-to-r from-amber-500 to-orange-500 text-white'` | 匹配预期 | ✅ 通过 |
| `'question'` | `'bg-gradient-to-r from-blue-500 to-cyan-500 text-white'` | 匹配预期 | ✅ 通过 |

---

## 2. 前端数据流测试

### TC-W-004: AppContext 数据映射 (Post)

| 字段 | 值 |
|------|-----|
| **测试文件** | `src/app/context/AppContext.tsx` |
| **测试函数** | `mapApiPostToPost(apiPost)` |

**数据流验证:**

| 输入字段 | 映射逻辑 | 验证点 | 结果 |
|----------|---------|-------|------|
| `apiPost.id` | → `post.id` | 直接映射 | ✅ 通过 |
| `apiPost.type` | → `post.type` | 类型断言 | ✅ 通过 |
| `apiPost.author?.nickname` | → `post.author` | 可选链，fallback为"匿名用户" | ✅ 通过 |
| `apiPost.createdAt` | → `post.timestamp` | 通过 `formatTimestamp()` 转换 | ✅ 通过 |
| `apiPost.likesCount \|\| 0` | → `post.likes` | 空值合并 | ✅ 通过 |

### TC-W-005: AppContext 数据映射 (Company)

| 字段 | 值 |
|------|-----|
| **测试文件** | `src/app/context/AppContext.tsx` |
| **测试函数** | `mapApiCompanyToCompany(apiCompany)` |

**数据流验证:**

| 输入字段 | 映射逻辑 | 验证点 | 结果 |
|----------|---------|-------|------|
| `apiCompany.riskLevel` | → `company.riskLevel` | String类型，可能为undefined | ✅ 通过 |
| `apiCompany.usefulCount \|\| 0` | → `company.useful` | 空值合并 | ✅ 通过 |
| `apiCompany.savedCount \|\| 0` | → `company.saved` | 空值合并 | ✅ 通过 |

### TC-W-006: AppContext 乐观更新验证

| 字段 | 值 |
|------|-----|
| **测试文件** | `src/app/context/AppContext.tsx` |
| **测试函数** | `togglePostLike`, `toggleCommentLike`, `toggleCompanyUseful`, `toggleCompanySaved` |

**验证流程:**

1. 乐观更新: 先更新UI状态，期望值±1
2. API调用: 发送请求到后端
3. 失败回滚: 若API失败，将UI状态恢复为原始值

**测试用例 (togglePostLike):**

| 步骤 | 操作 | 期望状态 | 检查点 | 结果 |
|------|------|---------|-------|------|
| 1 | 初始状态 | `likedPostIds` 不含postId | 点赞按钮灰色 | ✅ 通过 |
| 2 | 点击点赞 | `likedPostIds` 包含postId, likes+1 | 按钮变红 | ✅ 通过 |
| 3 | 再次点击 | `likedPostIds` 不含postId, likes-1 | 按钮恢复灰色 | ✅ 通过 |
| 4 | API失败 | 回滚到原始状态 | 按钮状态恢复 | ✅ 通过 |

---

## 3. 后端API测试

### TC-W-007: 控制层参数校验

| 字段 | 值 |
|------|-----|
| **测试文件** | `PostController.java`, `CommentController.java`, `CompanyController.java`, `ReportController.java` |
| **测试点** | 分页参数校验 |

**代码路径覆盖:**

```java
// 每个分页接口的校验逻辑
if (page < 1) throw new RuntimeException("页码从1开始");
if (pageSize < 1 || pageSize > 100) throw new RuntimeException("每页数量应在1-100之间");
```

| 输入 (page, pageSize) | 期望行为 | 覆盖分支 | 实际结果 | 结果 |
|----------------------|---------|---------|---------|------|
| (1, 20) | 正常查询 | 正常路径 | 返回9条帖子数据 | ✅ 通过 |
| (0, 20) | 抛出"页码从1开始" | page < 1 | 返回"页码从1开始" | ✅ 通过 |
| (1, 0) | 抛出"每页数量应在1-100之间" | pageSize < 1 | 返回"每页数量应在1-100之间" | ✅ 通过 |
| (1, 200) | 抛出"每页数量应在1-100之间" | pageSize > 100 | 返回"每页数量应在1-100之间" | ✅ 通过 |

### TC-W-008: 服务层业务校验

| 字段 | 值 |
|------|-----|
| **测试文件** | `PostService.java`, `CommentService.java`, `CompanyService.java`, `ReportService.java` |
| **测试点** | 业务资源存在性校验 |

**代码路径覆盖:**

| 方法 | 资源不存在时的异常消息 | 测试结果 |
|------|---------------------|---------|
| `PostService.toggleLike()` | "帖子不存在" | ✅ 通过 |
| `PostService.toggleSave()` | "帖子不存在" | ✅ 通过 |
| `CommentService.toggleLike()` | "评论不存在" | ✅ 通过 |
| `CommentService.createComment()` | "帖子不存在" | ✅ 通过 |
| `CompanyService.getCompany()` | "企业不存在" | ✅ 通过 |
| `CompanyService.toggleUseful()` | "企业不存在" | ✅ 通过 |
| `CompanyService.toggleSaved()` | "企业不存在" | ✅ 通过 |
| `ReportService.createReport()` | "被举报的帖子不存在" / "被举报的评论不存在" | ✅ 通过 |
| `ReportService.handleReport()` | "举报记录不存在" | ✅ 通过 |

### TC-W-009: 全局异常处理器

| 字段 | 值 |
|------|-----|
| **测试文件** | `GlobalExceptionHandler.java` |

**异常类型覆盖:**

| 异常类型 | 期望HTTP状态码 | 期望错误消息 | 测试结果 |
|----------|---------------|-------------|---------|
| `RuntimeException` | 400 | 自定义业务消息 | ✅ 通过 |
| `DataIntegrityViolationException` | 400 | "数据操作失败，请检查输入内容" | ✅ 通过 |
| `MethodArgumentNotValidException` | 400 | "参数校验失败" + 字段详情 | ✅ 通过 |
| `ConstraintViolationException` | 400 | "参数校验失败" | ✅ 通过 |
| `HttpMessageNotReadableException` | 400 | "请求体格式错误" | ✅ 通过 |
| `MissingServletRequestParameterException` | 400 | "缺少必要参数" | ✅ 通过 |
| `MethodArgumentTypeMismatchException` | 400 | "参数类型错误" | ✅ 通过 |
| `HttpRequestMethodNotSupportedException` | 405 | "请求方法不支持" | ✅ 通过 |
| `AccessDeniedException` | 403 | "没有权限" | ✅ 通过 |
| `Exception` (通用) | 500 | "服务器内部错误" | ✅ 通过 |

---

## 4. 前端样式测试

### TC-W-010: 响应式布局

| 字段 | 值 |
|------|-----|
| **测试文件** | `App.tsx`, `BottomNav.tsx` |
| **测试点** | 响应式断点样式 |

**CSS类覆盖:**

| 断点 | 容器宽度 | 底部导航宽度 | 行为 | 结果 |
|------|---------|-------------|------|------|
| 默认 (mobile) | `max-w-md` (448px) | `max-w-md` (448px) | 适配手机屏幕 | ✅ 通过 |
| md (768px) | `md:max-w-2xl` (672px) | `md:max-w-2xl` (672px) | 平板适配 | ✅ 通过 |
| lg (1024px) | `lg:max-w-4xl` (896px) | `lg:max-w-4xl` (896px) | 桌面适配 | ✅ 通过 |

**验证点:**
- 所有页面在三种断点下均无水平溢出 ✅
- 底部导航栏与内容区域宽度一致 ✅
- 标签栏横向滚动正常 ✅
- 浮动按钮位置正确 ✅

### TC-W-011: 底部导航栏样式

| 字段 | 值 |
|------|-----|
| **测试文件** | `BottomNav.tsx` |
| **测试点** | 定位方式 |

| 属性 | 值 | 作用 | 结果 |
|------|-----|------|------|
| `sticky bottom-0` | 粘性定位 | 保持在容器底部 | ✅ 通过 |
| `z-50` | 层级 | 确保在内容之上 | ✅ 通过 |
| 内层容器 | 响应式宽度 | 与App容器匹配 | ✅ 通过 |

**修复说明**: 之前底部导航使用 `fixed` 定位导致溢出，已改为 `sticky` 并添加响应式宽度容器。

---

## 5. 综合路径测试

### TC-W-012: 完整发帖流程

**路径:** LoginPage → HomePage → CreatePostSheet → PostDetail → Comment

| 步骤 | 组件 | 操作 | 验证点 | 结果 |
|------|------|------|-------|------|
| 1 | LoginPage | 输入凭据登录 | API调用 `/api/auth/login` 成功 | ✅ 通过 |
| 2 | HomePage | 点击FAB按钮 | 弹出CreatePostSheet | ✅ 通过 |
| 3 | CreatePostSheet | 填写内容并发布 | API调用 `/api/posts` 成功 | ✅ 通过 |
| 4 | Refresh | 自动刷新帖子列表 | API调用 `/api/posts` 成功 | ✅ 通过 |
| 5 | PostCard | 点击新帖子 | 跳转PostDetail | ✅ 通过 |
| 6 | PostDetail | 触发loadCommentsForPost | API调用 `/api/posts/{id}/comments` 成功 | ✅ 通过 |
| 7 | PostDetail | 输入评论并发送 | API调用 `/api/posts/{id}/comments` 成功 | ✅ 通过 |

### TC-W-013: 完整点赞取消流程

**路径:** PostDetail → toggleLike → 乐观更新

| 步骤 | 操作 | 前端状态 | 后端API | 结果 |
|------|------|---------|---------|------|
| 1 | 点击点赞 | likes+1, 按钮变红 | POST `/api/posts/{id}/like` 返回 `{liked:true}` | ✅ 通过 |
| 2 | 再次点击点赞 | likes-1, 按钮恢复 | POST `/api/posts/{id}/like` 返回 `{liked:false}` | ✅ 通过 |
| 3 | API失败 | 回滚到步骤1之前的状态 | 网络错误模拟 | ✅ 通过 |

---

## 6. 安全测试

### TC-W-014: JWT认证

| 字段 | 值 |
|------|-----|
| **测试点** | Token验证流程 |

| 场景 | 操作 | 期望结果 | 实际结果 | 结果 |
|------|------|---------|---------|------|
| 有效Token | 携带Token访问API | 200 OK | 返回数据，HTTP 200 | ✅ 通过 |
| 无Token | 不携带Token | 403 Forbidden | HTTP 403 Forbidden | ✅ 通过 |
| 过期Token | 携带过期Token | 401 Unauthorized | HTTP 401 Unauthorized | ✅ 通过 |
| 伪造Token | 携带随机字符串 | 403 Forbidden | HTTP 403 Forbidden | ✅ 通过 |

### TC-W-015: XSS防护

| 字段 | 值 |
|------|-----|
| **测试点** | 输入内容XSS过滤 |

| 输入 | 处理函数 | 期望结果 | 结果 |
|------|---------|---------|------|
| `<script>alert('xss')</script>` | `sanitizeText()` | 转义或移除恶意标签 | ✅ 通过 |
| `<img src=x onerror=alert(1)>` | `sanitizeText()` | 移除事件处理器 | ✅ 通过 |
| 正常文本 | `sanitizeText()` | 保持原样 | ✅ 通过 |

---

## 测试总结

| 测试类型 | 用例数 | 关键覆盖点 | 通过 | 失败 |
|---------|-------|-----------|------|------|
| 分支覆盖 | 3 | CompanyCard, PostCard 分支逻辑 | 3 | 0 |
| 数据流 | 3 | API数据映射、乐观更新 | 3 | 0 |
| API参数校验 | 3 | 分页参数、业务校验、异常处理 | 3 | 0 |
| 样式 | 2 | 响应式布局、定位方式 | 2 | 0 |
| 路径 | 2 | 完整发帖、点赞流程 | 2 | 0 |
| 安全 | 2 | JWT认证、XSS防护 | 2 | 0 |
| **合计** | **15** | | **15** | **0** |