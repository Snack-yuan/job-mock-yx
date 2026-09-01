import { Conversation, Message, Friend, FriendRequest, HotSearchItem, Post } from '../types';

const TOKEN_KEY = 'jr-auth-token';
const REFRESH_TOKEN_KEY = 'jr-refresh-token';
const USER_KEY = 'jr-auth-user';
const KEEP_LOGIN_KEY = 'jr-keep-login';

// ====== Token 过期回调 ======
let onTokenExpiredCallback: (() => void) | null = null;

export function setOnTokenExpired(callback: () => void) {
  onTokenExpiredCallback = callback;
}

// ====== Token 管理 ======
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setRefreshToken(token: string): void {
  localStorage.setItem(REFRESH_TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  localStorage.removeItem(KEEP_LOGIN_KEY);
}

export function getStoredUser(): { id: string; username: string; nickname: string; avatar: string; isAdmin: boolean; anonymousPreference: boolean } | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: { id: string; username: string; nickname: string; avatar: string; isAdmin: boolean; anonymousPreference: boolean }): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// 保持登录状态
export function getKeepLogin(): boolean {
  return localStorage.getItem(KEEP_LOGIN_KEY) === 'true';
}

export function setKeepLogin(keep: boolean): void {
  if (keep) {
    localStorage.setItem(KEEP_LOGIN_KEY, 'true');
  } else {
    localStorage.removeItem(KEEP_LOGIN_KEY);
  }
}

// 清理前端缓存数据（保留后端数据）
export function clearLocalCache(): void {
  const token = localStorage.getItem(TOKEN_KEY);
  const refreshToken = localStorage.getItem(REFRESH_TOKEN_KEY);
  const user = localStorage.getItem(USER_KEY);
  const keepLogin = localStorage.getItem(KEEP_LOGIN_KEY);

  localStorage.clear();

  // 保留登录凭证
  if (token) localStorage.setItem(TOKEN_KEY, token);
  if (refreshToken) localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
  if (user) localStorage.setItem(USER_KEY, user);
  if (keepLogin) localStorage.setItem(KEEP_LOGIN_KEY, keepLogin);
}

// ====== Token 刷新机制 ======
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function onRefreshed(token: string) {
  refreshSubscribers.forEach((cb) => cb(token));
  refreshSubscribers = [];
}

function addRefreshSubscriber(cb: (token: string) => void) {
  refreshSubscribers.push(cb);
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const response = await fetch('/api/auth/refresh', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    const result = await response.json();
    if (response.ok && result.success && result.data) {
      setToken(result.data.token);
      setRefreshToken(result.data.refreshToken);
      if (result.data.user) {
        setStoredUser(result.data.user);
      }
      return result.data.token;
    }
    return null;
  } catch {
    return null;
  }
}

// ====== API 请求封装 ======
interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: { code: string; message: string; details?: Record<string, string[]> };
  items?: T[];
  pagination?: any;
}

class ApiError extends Error {
  public code: string;
  public details?: Record<string, string[]>;

  constructor(message: string, code: string = 'UNKNOWN_ERROR', details?: Record<string, string[]>) {
    super(message);
    this.code = code;
    this.details = details;
  }
}

/** 格式化错误消息：优先使用 details 中的字段级错误信息 */
function formatErrorMessage(error: { code: string; message: string; details?: Record<string, string[]> } | undefined, fallback: string): string {
  if (error?.details) {
    const detailValues = Object.values(error.details).flat().filter(Boolean);
    if (detailValues.length > 0) {
      return detailValues.join('；');
    }
  }
  return error?.message || fallback;
}

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
  _retried = false,
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(endpoint, {
    ...options,
    headers,
  });

  // 401/403 且未重试过 → 尝试刷新 Token
  if ((response.status === 401 || response.status === 403) && !_retried) {
    if (!isRefreshing) {
      isRefreshing = true;
      const newToken = await refreshAccessToken();
      isRefreshing = false;

      if (newToken) {
        // 刷新成功，重试原始请求
        onRefreshed(newToken);
        return request<T>(endpoint, options, true);
      } else {
        // 刷新失败，清除登录状态
        removeToken();
        refreshSubscribers = [];
        onTokenExpiredCallback?.();
        throw new ApiError('登录已过期，请重新登录', 'TOKEN_EXPIRED');
      }
    } else {
      // 正在刷新中，等待刷新完成
      return new Promise<T>((resolve, reject) => {
        addRefreshSubscriber((newToken: string) => {
          headers['Authorization'] = `Bearer ${newToken}`;
          fetch(endpoint, { ...options, headers })
            .then((res) => res.json())
            .then((result: ApiResponse<T>) => {
              if (!result.success) {
                reject(new ApiError(formatErrorMessage(result.error, '请求失败'), result.error?.code || 'API_ERROR'));
                return;
              }
              if (result.data !== undefined) resolve(result.data as T);
              else if (result.items !== undefined) resolve(result as unknown as T);
              else resolve(result as unknown as T);
            })
            .catch(reject);
        });
      });
    }
  }

  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.success) {
    const errMsg = formatErrorMessage(result.error, `请求失败 (${response.status})`);
    const errCode = result.error?.code || 'API_ERROR';
    throw new ApiError(errMsg, errCode, result.error?.details);
  }

  if (result.data !== undefined) {
    return result.data;
  }
  if (result.items !== undefined) {
    return result as unknown as T;
  }
  return result as unknown as T;
}

// ====== Auth API ======
export const authApi = {
  login: (username: string, password: string) =>
    request<{ user: { id: string; username: string; nickname: string; avatar: string; isAdmin: boolean; anonymousPreference: boolean }; token: string; refreshToken: string }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ username, password }) },
    ),

  register: (username: string, email: string, password: string, nickname?: string) =>
    request<{ user: { id: string; username: string; nickname: string; avatar: string }; token: string }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify({ username, email, password, nickname }) },
    ),

  profile: () =>
    request<{ id: string; username: string; nickname: string; avatar: string; bio: string; isAdmin: boolean; createdAt: string; postsCount: number; commentsCount: number; savedPostsCount: number; rantsCount: number; guidesCount: number; questionsCount: number }>(
      '/api/auth/profile',
    ),

  refresh: (refreshToken: string) =>
    request<{ user: { id: string; username: string; nickname: string; avatar: string; isAdmin: boolean; anonymousPreference: boolean }; token: string; refreshToken: string }>(
      '/api/auth/refresh',
      { method: 'POST', body: JSON.stringify({ refreshToken }) },
    ),

  updateAnonymousPreference: (anonymousPreference: boolean) =>
    request<void>('/api/auth/anonymous-preference', {
      method: 'PUT',
      body: JSON.stringify({ anonymousPreference }),
    }),
};

// ====== Posts API ======
export const postsApi = {
  list: (params?: { page?: number; pageSize?: number; type?: string; tag?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    if (params?.type) query.set('type', params.type);
    if (params?.tag) query.set('tag', params.tag);
    if (params?.search) query.set('search', params.search);
    const qs = query.toString();
    return request<{ items: any[]; pagination: any }>(`/api/posts${qs ? `?${qs}` : ''}`);
  },

  getById: (id: string) => request<any>(`/api/posts/${id}`),

  create: (data: { type: string; title: string; content: string; isAnonymous: boolean; tags: string[]; company?: string }) =>
    request<any>('/api/posts', { method: 'POST', body: JSON.stringify(data) }),

  toggleLike: (id: string) => request<{ liked: boolean }>(`/api/posts/${id}/like`, { method: 'POST' }),

  toggleSave: (id: string) => request<{ saved: boolean }>(`/api/posts/${id}/save`, { method: 'POST' }),

  getLikedIds: () => request<{ ids: string[] }>('/api/posts/liked-ids'),
};

// ====== Comments API ======
export const commentsApi = {
  listByPost: (postId: string, params?: { page?: number; pageSize?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return request<{ items: any[]; pagination: any }>(`/api/posts/${postId}/comments${qs ? `?${qs}` : ''}`);
  },

  create: (postId: string, content: string, isAnonymous: boolean = false) =>
    request<any>(`/api/posts/${postId}/comments`, { method: 'POST', body: JSON.stringify({ content, isAnonymous }) }),

  toggleLike: (id: string) => request<{ liked: boolean }>(`/api/comments/${id}/like`, { method: 'POST' }),

  getLikedIds: () => request<{ ids: string[] }>('/api/comments/liked-ids'),
};

// ====== Companies API ======
export const companiesApi = {
  list: (params?: { page?: number; pageSize?: number; search?: string; riskLevel?: string }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    if (params?.search) query.set('search', params.search);
    if (params?.riskLevel) query.set('riskLevel', params.riskLevel);
    const qs = query.toString();
    return request<{ items: any[]; pagination: any }>(`/api/companies${qs ? `?${qs}` : ''}`);
  },

  getById: (id: string) => request<any>(`/api/companies/${id}`),

  toggleUseful: (id: string) => request<{ useful: boolean }>(`/api/companies/${id}/useful`, { method: 'POST' }),

  toggleSaved: (id: string) => request<{ saved: boolean }>(`/api/companies/${id}/save`, { method: 'POST' }),

  getUserStates: () => request<{ savedIds: string[]; usefulIds: string[] }>('/api/companies/user-states'),
};

// ====== Reports API ======
export const reportsApi = {
  create: (data: { targetId: string; targetType: 'post' | 'comment'; reason: string; detail?: string }) =>
    request<any>('/api/reports', { method: 'POST', body: JSON.stringify(data) }),

  listMy: (params?: { page?: number; pageSize?: number }) => {
    const query = new URLSearchParams();
    if (params?.page) query.set('page', String(params.page));
    if (params?.pageSize) query.set('pageSize', String(params.pageSize));
    const qs = query.toString();
    return request<{ items: any[]; pagination: any }>(`/api/reports/my${qs ? `?${qs}` : ''}`);
  },
};

// ====== Feedback API ======
export const feedbackApi = {
  create: (data: { type: string; content: string; contact?: string }) =>
    request<any>('/api/feedback', { method: 'POST', body: JSON.stringify(data) }),
};

// ====== Conversations / Messages API ======
export const messageApi = {
  getConversations: () => request<Conversation[]>('/api/conversations'),
  createConversation: (targetUserId: string) =>
    request<Conversation>('/api/conversations', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    }),
  getMessages: (conversationId: string, page: number = 1, pageSize: number = 20) =>
    request<{ content: Message[]; pagination: any }>(`/api/conversations/${conversationId}/messages?page=${page}&pageSize=${pageSize}`),
  sendMessage: (conversationId: string, content: string) =>
    request<Message>(`/api/conversations/${conversationId}/messages`, {
      method: 'POST',
      body: JSON.stringify({ content }),
    }),
  markRead: (conversationId: string) =>
    request<void>(`/api/conversations/${conversationId}/read`, { method: 'POST' }),
  getUnreadCount: () => request<{ count: number }>('/api/messages/unread-count'),
};

// ====== Friends API ======
export const friendApi = {
  getFriends: () => request<Friend[]>('/api/friends'),
  sendFriendRequest: (targetUserId: string) =>
    request<void>('/api/friends/request', {
      method: 'POST',
      body: JSON.stringify({ targetUserId }),
    }),
  getPendingRequests: () => request<FriendRequest[]>('/api/friends/requests/pending'),
  handleFriendRequest: (requestId: string, action: 'accept' | 'reject') =>
    request<void>(`/api/friends/request/${requestId}/${action}`, { method: 'POST' }),
};

// ====== Tracking API ======
export const trackingApi = {
  batchReportEvents: (events: {
    eventType: string;
    targetType?: string;
    targetId?: string;
    pageName?: string;
    extraData?: string;
    durationSeconds?: number;
    sessionId: string;
  }[]) => request<void>('/api/events/batch', {
    method: 'POST',
    body: JSON.stringify(events),
  }),
};

// ====== Hot Search API ======
export const hotSearchApi = {
  getHotSearch: () => request<HotSearchItem[]>('/api/hot-search'),
};

// ====== Recommended Posts API ======
export const recommendationApi = {
  getRecommendedPosts: (page: number = 1, pageSize: number = 20) =>
    request<{ items: any[]; pagination: any }>(`/api/posts/recommended?page=${page}&pageSize=${pageSize}`),
};

export { ApiError };