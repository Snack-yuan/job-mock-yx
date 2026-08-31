const TOKEN_KEY = 'jr-auth-token';
const USER_KEY = 'jr-auth-user';

// ====== Token 管理 ======
export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeToken(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function getStoredUser(): { id: string; username: string; nickname: string; avatar: string; isAdmin: boolean } | null {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export function setStoredUser(user: { id: string; username: string; nickname: string; avatar: string; isAdmin: boolean }): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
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

async function request<T>(
  endpoint: string,
  options: RequestInit = {},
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

  const result: ApiResponse<T> = await response.json();

  if (!response.ok || !result.success) {
    const errMsg = result.error?.message || `请求失败 (${response.status})`;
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
    request<{ user: { id: string; username: string; nickname: string; avatar: string; isAdmin: boolean }; token: string; refreshToken: string }>(
      '/api/auth/login',
      { method: 'POST', body: JSON.stringify({ username, password }) },
    ),

  register: (username: string, email: string, password: string, nickname?: string) =>
    request<{ user: { id: string; username: string; nickname: string; avatar: string }; token: string }>(
      '/api/auth/register',
      { method: 'POST', body: JSON.stringify({ username, email, password, nickname }) },
    ),

  profile: () =>
    request<{ id: string; username: string; nickname: string; avatar: string; bio: string; isAdmin: boolean; createdAt: string; postsCount: number; commentsCount: number; likesReceived: number; savedPostsCount: number }>(
      '/api/auth/profile',
    ),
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

export { ApiError };