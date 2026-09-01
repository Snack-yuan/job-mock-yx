import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { postsApi, commentsApi, companiesApi, reportsApi, authApi, getStoredUser, setStoredUser, messageApi } from "../services/api";
import { wsManager } from "../services/websocket";
import { tracker } from "../services/tracking";
import type { Comment, Company, Notification, Post, PostType, Report, ReportReason } from "../types";
import { sanitizeText, validateCommentInput, validatePostInput } from "../utils/validation";

interface AppContextValue {
  posts: Post[];
  companies: Company[];
  comments: Record<string, Comment[]>;
  likedPostIds: Set<string>;
  likedCommentIds: Set<string>;
  usefulCompanyIds: Set<string>;
  savedCompanyIds: Set<string>;
  reports: Report[];
  notifications: Notification[];
  unreadNotifications: number;
  loading: boolean;
  postsLoading: boolean;
  postsHasMore: boolean;
  companiesLoading: boolean;
  companiesHasMore: boolean;
  commentsLoading: Record<string, boolean>;
  commentsHasMore: Record<string, boolean>;
  anonymousPreference: boolean;
  setAnonymousPreference: (value: boolean) => Promise<void>;
  getPostById: (id: string) => Post | undefined;
  getCommentsForPost: (postId: string) => Comment[];
  loadCommentsForPost: (postId: string) => Promise<void>;
  loadMoreCommentsForPost: (postId: string) => Promise<void>;
  getUserPosts: () => Post[];
  getUserComments: () => (Comment & { postTitle: string })[];
  getSavedCompanyList: () => Company[];
  addPost: (input: {
    type: PostType;
    title: string;
    content: string;
    isAnonymous: boolean;
    tags: string[];
    company?: string;
  }) => Promise<{ success: boolean; error?: string }>;
  addComment: (postId: string, content: string, isAnonymous?: boolean) => Promise<{ success: boolean; error?: string }>;
  togglePostLike: (postId: string) => Promise<void>;
  toggleCommentLike: (commentId: string) => Promise<void>;
  toggleCompanyUseful: (companyId: string) => Promise<void>;
  toggleCompanySaved: (companyId: string) => Promise<void>;
  addReport: (targetId: string, targetType: "post" | "comment", reason: ReportReason, detail: string) => Promise<void>;
  markNotificationRead: (notificationId: string) => void;
  markAllNotificationsRead: () => void;
  getUserStats: () => { rants: number; guides: number; saved: number; questions: number; answers: number };
  refreshPosts: (params?: { search?: string; type?: string; tag?: string }) => Promise<void>;
  loadMorePosts: () => Promise<void>;
  refreshCompanies: (params?: { search?: string; riskLevel?: string }) => Promise<void>;
  loadMoreCompanies: () => Promise<void>;
  messageUnreadCount: number;
  refreshMessageUnreadCount: () => Promise<void>;
}

const PAGE_SIZE = 20;

const AppContext = createContext<AppContextValue | null>(null);

function formatTimestamp(dateStr: string): string {
  const date = new Date(dateStr);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "刚刚";
  if (diffMin < 60) return `${diffMin}分钟前`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}小时前`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}天前`;
  return date.toLocaleDateString("zh-CN");
}

function sanitizeGarbledText(text: string): string {
  return text
    .replace(/\uFFFD/g, "")
    .replace(/\?{2,}/g, "")
    .trim();
}

function sanitizeTags(tags: string[]): string[] {
  return tags.map((t) => sanitizeGarbledText(t)).filter((t) => t.length > 0);
}

function mapApiPostToPost(apiPost: any): Post {
  return {
    id: apiPost.id,
    type: apiPost.type,
    title: sanitizeGarbledText(apiPost.title || ""),
    content: sanitizeGarbledText(apiPost.content || ""),
    author: apiPost.author?.nickname || "匿名用户",
    authorId: apiPost.author?.id || "",
    isAnonymous: apiPost.isAnonymous,
    timestamp: formatTimestamp(apiPost.createdAt),
    likes: apiPost.likesCount || 0,
    comments: apiPost.commentsCount || 0,
    tags: sanitizeTags(apiPost.tags || []),
    company: apiPost.company || undefined,
  };
}

function mapApiCompanyToCompany(apiCompany: any): Company {
  return {
    id: apiCompany.id,
    name: sanitizeGarbledText(apiCompany.name || ""),
    location: sanitizeGarbledText(apiCompany.location || ""),
    industry: sanitizeGarbledText(apiCompany.industry || ""),
    riskLevel: apiCompany.riskLevel,
    interviewProcess: sanitizeGarbledText(apiCompany.interviewProcess || ""),
    salary: sanitizeGarbledText(apiCompany.salary || ""),
    atmosphere: sanitizeGarbledText(apiCompany.atmosphere || ""),
    warning: sanitizeGarbledText(apiCompany.warning || ""),
    useful: apiCompany.usefulCount || 0,
    saved: apiCompany.savedCount || 0,
  };
}

function mapApiCommentToComment(apiComment: any): Comment {
  return {
    id: apiComment.id,
    postId: apiComment.postId,
    author: apiComment.author?.nickname || "匿名用户",
    authorId: apiComment.author?.id || "",
    isAnonymous: apiComment.isAnonymous || false,
    content: sanitizeGarbledText(apiComment.content || ""),
    timestamp: formatTimestamp(apiComment.createdAt),
    likes: apiComment.likesCount || 0,
  };
}

function mapApiReportToReport(apiReport: any): Report {
  return {
    id: apiReport.id,
    targetId: apiReport.targetId,
    targetType: apiReport.targetType,
    reason: apiReport.reason,
    detail: apiReport.detail || "",
    reporter: apiReport.reporterId || "",
    timestamp: formatTimestamp(apiReport.createdAt),
    status: apiReport.status || "pending",
  };
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [comments, setComments] = useState<Record<string, Comment[]>>({});
  const [likedPostIds, setLikedPostIds] = useState<Set<string>>(new Set());
  const [likedCommentIds, setLikedCommentIds] = useState<Set<string>>(new Set());
  const [usefulCompanyIds, setUsefulCompanyIds] = useState<Set<string>>(new Set());
  const [savedCompanyIds, setSavedCompanyIds] = useState<Set<string>>(new Set());
  const [reports, setReports] = useState<Report[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [postsLoading, setPostsLoading] = useState(false);
  const [postsHasMore, setPostsHasMore] = useState(true);
  const [postsPage, setPostsPage] = useState(1);
  const [companiesLoading, setCompaniesLoading] = useState(false);
  const [companiesHasMore, setCompaniesHasMore] = useState(true);
  const [companiesPage, setCompaniesPage] = useState(1);
  const [commentsLoading, setCommentsLoading] = useState<Record<string, boolean>>({});
  const [commentsHasMore, setCommentsHasMore] = useState<Record<string, boolean>>({});
  const [commentsPage, setCommentsPage] = useState<Record<string, number>>({});
  const [anonymousPreference, setAnonymousPreferenceState] = useState(() => {
    const user = getStoredUser();
    return user ? user.anonymousPreference : true;
  });
  const [messageUnreadCount, setMessageUnreadCount] = useState(0);

  const setAnonymousPreference = useCallback(async (value: boolean) => {
    try {
      await authApi.updateAnonymousPreference(value);
      setAnonymousPreferenceState(value);
      const user = getStoredUser();
      if (user) {
        setStoredUser({ ...user, anonymousPreference: value });
      }
    } catch (err: any) {
      toast.error(err.message || "更新匿名偏好失败");
      throw err;
    }
  }, [toast]);

  // 当前查询参数状态
  const currentQueryParamsRef = useRef<{ search?: string; tag?: string; type?: string }>({});

  // ====== Posts: 分页加载 ======
  const refreshPosts = useCallback(async (params?: { search?: string; type?: string; tag?: string }) => {
    currentQueryParamsRef.current = params ?? {};
    setPostsLoading(true);
    setPostsPage(1);
    try {
      const result = await postsApi.list({ page: 1, pageSize: PAGE_SIZE, ...params });
      setPosts((result.items || []).map(mapApiPostToPost));
      setPostsHasMore(result.pagination?.hasMore ?? false);
    } catch (err) {
      console.error("加载帖子失败:", err);
    } finally {
      setPostsLoading(false);
    }
  }, []);

  const loadMorePosts = useCallback(async () => {
    setPostsLoading(true);
    const nextPage = postsPage + 1;
    try {
      const result = await postsApi.list({
        page: nextPage,
        pageSize: PAGE_SIZE,
        ...currentQueryParamsRef.current,
      });
      const mapped = (result.items || []).map(mapApiPostToPost);
      setPosts((prev) => [...prev, ...mapped]);
      setPostsPage(nextPage);
      setPostsHasMore(result.pagination?.hasMore ?? false);
    } catch (err) {
      console.error("加载更多帖子失败:", err);
    } finally {
      setPostsLoading(false);
    }
  }, [postsPage]);

  // ====== Companies: 分页加载 ======
  const refreshCompanies = useCallback(async (params?: { search?: string; riskLevel?: string }) => {
    setCompaniesLoading(true);
    setCompaniesPage(1);
    try {
      const result = await companiesApi.list({ page: 1, pageSize: PAGE_SIZE, ...params });
      setCompanies((result.items || []).map(mapApiCompanyToCompany));
      setCompaniesHasMore(result.pagination?.hasMore ?? false);
    } catch (err) {
      console.error("加载企业数据失败:", err);
    } finally {
      setCompaniesLoading(false);
    }
  }, []);

  const loadMoreCompanies = useCallback(async () => {
    setCompaniesLoading(true);
    const nextPage = companiesPage + 1;
    try {
      const result = await companiesApi.list({ page: nextPage, pageSize: PAGE_SIZE });
      const mapped = (result.items || []).map(mapApiCompanyToCompany);
      setCompanies((prev) => [...prev, ...mapped]);
      setCompaniesPage(nextPage);
      setCompaniesHasMore(result.pagination?.hasMore ?? false);
    } catch (err) {
      console.error("加载更多企业数据失败:", err);
    } finally {
      setCompaniesLoading(false);
    }
  }, [companiesPage]);

  // ====== 用户统计数据（从后端精确获取） ======
  const [profileStats, setProfileStats] = useState<{ postsCount: number; commentsCount: number; savedPostsCount: number; rantsCount: number; guidesCount: number; questionsCount: number } | null>(null);

  // ====== 初始加载（仅登录后执行） ======
  useEffect(() => {
    const user = getStoredUser();
    if (!user) {
      setLoading(false);
      return;
    }

    async function init() {
      setLoading(true);
      await Promise.all([refreshPosts(), refreshCompanies()]);
      try {
        const [likedPostResult, likedCommentResult, companyStateResult, myReportsResult, profileResult] = await Promise.all([
          postsApi.getLikedIds(),
          commentsApi.getLikedIds(),
          companiesApi.getUserStates(),
          reportsApi.listMy({ page: 1, pageSize: 50 }),
          authApi.profile(),
        ]);
        setLikedPostIds(new Set(likedPostResult.ids));
        setLikedCommentIds(new Set(likedCommentResult.ids));
        setSavedCompanyIds(new Set(companyStateResult.savedIds));
        setUsefulCompanyIds(new Set(companyStateResult.usefulIds));
        setReports((myReportsResult.items || []).map(mapApiReportToReport));
        setProfileStats({
          postsCount: profileResult.postsCount || 0,
          commentsCount: profileResult.commentsCount || 0,
          savedPostsCount: profileResult.savedPostsCount || 0,
          rantsCount: profileResult.rantsCount || 0,
          guidesCount: profileResult.guidesCount || 0,
          questionsCount: profileResult.questionsCount || 0,
        });
      } catch (err) {
        console.error("加载用户状态失败:", err);
      }
      setLoading(false);
    }
    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ====== WebSocket 连接管理 ======
  useEffect(() => {
    const user = getStoredUser();
    if (user) {
      wsManager.connect();
      tracker.restoreOffline();
    }
    return () => {
      wsManager.disconnect();
    };
  }, []);

  // ====== 消息未读数 ======
  const refreshMessageUnreadCount = useCallback(async () => {
    try {
      const data = await messageApi.getUnreadCount();
      setMessageUnreadCount(data.count);
    } catch {
      // ignore
    }
  }, []);

  // Listen for new messages to update unread count
  useEffect(() => {
    const handler = () => {
      refreshMessageUnreadCount();
    };
    wsManager.on('NEW_MESSAGE', handler);
    return () => wsManager.off('NEW_MESSAGE');
  }, [refreshMessageUnreadCount]);

  const getPostById = useCallback((id: string) => posts.find((p) => p.id === id), [posts]);

  // ====== Comments: 分页加载 ======
  const loadCommentsForPost = useCallback(async (postId: string) => {
    setCommentsLoading((prev) => ({ ...prev, [postId]: true }));
    setCommentsPage((prev) => ({ ...prev, [postId]: 1 }));
    try {
      const result = await commentsApi.listByPost(postId, { page: 1, pageSize: PAGE_SIZE });
      setComments((prev) => ({ ...prev, [postId]: (result.items || []).map(mapApiCommentToComment) }));
      setCommentsHasMore((prev) => ({ ...prev, [postId]: result.pagination?.hasMore ?? false }));
    } catch {
      // 静默失败
    } finally {
      setCommentsLoading((prev) => ({ ...prev, [postId]: false }));
    }
  }, []);

  const loadMoreCommentsForPost = useCallback(async (postId: string) => {
    const currentPage = commentsPage[postId] || 1;
    setCommentsLoading((prev) => ({ ...prev, [postId]: true }));
    const nextPage = currentPage + 1;
    try {
      const result = await commentsApi.listByPost(postId, { page: nextPage, pageSize: PAGE_SIZE });
      const mapped = (result.items || []).map(mapApiCommentToComment);
      setComments((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), ...mapped],
      }));
      setCommentsPage((prev) => ({ ...prev, [postId]: nextPage }));
      setCommentsHasMore((prev) => ({ ...prev, [postId]: result.pagination?.hasMore ?? false }));
    } catch {
      // 静默失败
    } finally {
      setCommentsLoading((prev) => ({ ...prev, [postId]: false }));
    }
  }, [commentsPage]);

  const getUserPosts = useCallback(() => {
    const user = getStoredUser();
    if (!user) return [];
    return posts.filter((p) => p.authorId === user.id);
  }, [posts]);

  const getUserComments = useCallback(() => {
    const user = getStoredUser();
    if (!user) return [];
    return Object.values(comments)
      .flat()
      .filter((c) => c.authorId === user.id)
      .map((c) => {
        const post = posts.find((p) => p.id === c.postId);
        return { ...c, postTitle: post?.title ?? "未知帖子" };
      });
  }, [comments, posts]);

  const getSavedCompanyList = useCallback(() => {
    return companies.filter((c) => savedCompanyIds.has(c.id));
  }, [companies, savedCompanyIds]);

  const addPost = useCallback(
    async (input: { type: PostType; title: string; content: string; isAnonymous: boolean; tags: string[]; company?: string }) => {
      try {
        const validation = validatePostInput(input.title, input.content);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }
        await postsApi.create({
          type: input.type,
          title: sanitizeText(input.title),
          content: sanitizeText(input.content),
          isAnonymous: input.isAnonymous,
          tags: input.tags.map(sanitizeText).filter(Boolean).slice(0, 5),
          company: input.company ? sanitizeText(input.company) : undefined,
        });
        await refreshPosts();
        toast.success("内容发布成功！");
        return { success: true };
      } catch (err: any) {
        toast.error(err.message || "发布失败，请稍后重试");
        return { success: false, error: err.message || "发布失败" };
      }
    },
    [refreshPosts, toast],
  );

  const addComment = useCallback(
    async (postId: string, content: string, isAnonymous = true) => {
      try {
        const validation = validateCommentInput(content);
        if (!validation.valid) {
          return { success: false, error: validation.error };
        }
        await commentsApi.create(postId, sanitizeText(content), isAnonymous);
        // 刷新评论（重新加载第一页）
        await loadCommentsForPost(postId);
        // 更新帖子评论数
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: p.comments + 1 } : p)));
        toast.success("评论发送成功");
        return { success: true };
      } catch (err: any) {
        toast.error(err.message || "评论失败");
        return { success: false, error: err.message || "评论失败" };
      }
    },
    [loadCommentsForPost, toast],
  );

  const togglePostLike = useCallback(
    async (postId: string) => {
      const wasLiked = likedPostIds.has(postId);
      setLikedPostIds((prev) => {
        const next = new Set(prev);
        wasLiked ? next.delete(postId) : next.add(postId);
        return next;
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + (wasLiked ? -1 : 1) } : p)));
      try {
        await postsApi.toggleLike(postId);
      } catch {
        setLikedPostIds((prev) => {
          const next = new Set(prev);
          wasLiked ? next.add(postId) : next.delete(postId);
          return next;
        });
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + (wasLiked ? 1 : -1) } : p)));
      }
    },
    [likedPostIds],
  );

  const toggleCommentLike = useCallback(
    async (commentId: string) => {
      const wasLiked = likedCommentIds.has(commentId);
      setLikedCommentIds((prev) => {
        const next = new Set(prev);
        wasLiked ? next.delete(commentId) : next.add(commentId);
        return next;
      });
      setComments((all) => {
        const updated: Record<string, Comment[]> = {};
        for (const [postId, list] of Object.entries(all)) {
          updated[postId] = list.map((c) => (c.id === commentId ? { ...c, likes: c.likes + (wasLiked ? -1 : 1) } : c));
        }
        return updated;
      });
      try {
        await commentsApi.toggleLike(commentId);
      } catch {
        setLikedCommentIds((prev) => {
          const next = new Set(prev);
          wasLiked ? next.add(commentId) : next.delete(commentId);
          return next;
        });
      }
    },
    [likedCommentIds],
  );

  const toggleCompanyUseful = useCallback(
    async (companyId: string) => {
      const wasUseful = usefulCompanyIds.has(companyId);
      setUsefulCompanyIds((prev) => {
        const next = new Set(prev);
        wasUseful ? next.delete(companyId) : next.add(companyId);
        return next;
      });
      setCompanies((prev) => prev.map((c) => (c.id === companyId ? { ...c, useful: c.useful + (wasUseful ? -1 : 1) } : c)));
      try {
        await companiesApi.toggleUseful(companyId);
      } catch {
        setUsefulCompanyIds((prev) => {
          const next = new Set(prev);
          wasUseful ? next.add(companyId) : next.delete(companyId);
          return next;
        });
      }
    },
    [usefulCompanyIds],
  );

  const toggleCompanySaved = useCallback(
    async (companyId: string) => {
      const wasSaved = savedCompanyIds.has(companyId);
      setSavedCompanyIds((prev) => {
        const next = new Set(prev);
        wasSaved ? next.delete(companyId) : next.add(companyId);
        return next;
      });
      setCompanies((prev) => prev.map((c) => (c.id === companyId ? { ...c, saved: c.saved + (wasSaved ? -1 : 1) } : c)));
      try {
        await companiesApi.toggleSaved(companyId);
      } catch {
        setSavedCompanyIds((prev) => {
          const next = new Set(prev);
          wasSaved ? next.add(companyId) : next.delete(companyId);
          return next;
        });
      }
    },
    [savedCompanyIds],
  );

  const addReport = useCallback(
    async (targetId: string, targetType: "post" | "comment", reason: ReportReason, detail: string) => {
      try {
        await reportsApi.create({ targetId, targetType, reason, detail });
        // 刷新举报记录列表
        const result = await reportsApi.listMy({ page: 1, pageSize: 50 });
        setReports((result.items || []).map(mapApiReportToReport));
        toast.success("举报已提交，我们会在24小时内处理");
      } catch (err: any) {
        toast.error(err.message || "举报提交失败");
      }
    },
    [toast],
  );

  const markNotificationRead = useCallback((notificationId: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const unreadNotifications = useMemo(() => notifications.filter((n) => !n.read).length, [notifications]);

  const getUserStats = useCallback(() => {
    if (profileStats) {
      return {
        rants: profileStats.rantsCount,
        guides: profileStats.guidesCount,
        saved: profileStats.savedPostsCount,
        questions: profileStats.questionsCount,
        answers: profileStats.commentsCount,
      };
    }
    const user = getStoredUser();
    if (!user) return { rants: 0, guides: 0, saved: 0, questions: 0, answers: 0 };
    const userPosts = posts.filter((p) => p.authorId === user.id);
    return {
      rants: userPosts.filter((p) => p.type === "rant").length,
      guides: userPosts.filter((p) => p.type === "guide").length,
      saved: savedCompanyIds.size,
      questions: userPosts.filter((p) => p.type === "question").length,
      answers: Object.values(comments).flat().filter((c) => c.authorId === user.id).length,
    };
  }, [profileStats, posts, comments, savedCompanyIds]);

  const getCommentsForPostSync = useCallback(
    (postId: string): Comment[] => {
      return comments[postId] ?? [];
    },
    [comments],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      posts,
      companies,
      comments,
      likedPostIds,
      likedCommentIds,
      usefulCompanyIds,
      savedCompanyIds,
      reports,
      notifications,
      unreadNotifications,
      loading,
      postsLoading,
      postsHasMore,
      companiesLoading,
      companiesHasMore,
      commentsLoading,
      commentsHasMore,
      anonymousPreference,
      setAnonymousPreference,
      getPostById,
      getCommentsForPost: getCommentsForPostSync,
      loadCommentsForPost,
      loadMoreCommentsForPost,
      getUserPosts: () => {
        const user = getStoredUser();
        if (!user) return [];
        return posts.filter((p) => p.authorId === user.id);
      },
      getUserComments: () => {
        const user = getStoredUser();
        if (!user) return [];
        return Object.values(comments)
          .flat()
          .filter((c) => c.authorId === user.id)
          .map((c) => {
            const post = posts.find((p) => p.id === c.postId);
            return { ...c, postTitle: post?.title ?? "未知帖子" };
          });
      },
      getSavedCompanyList: () => companies.filter((c) => savedCompanyIds.has(c.id)),
      addPost,
      addComment,
      togglePostLike,
      toggleCommentLike,
      toggleCompanyUseful,
      toggleCompanySaved,
      addReport,
      markNotificationRead,
      markAllNotificationsRead,
      getUserStats,
      refreshPosts,
      loadMorePosts,
      refreshCompanies,
      loadMoreCompanies,
      messageUnreadCount,
      refreshMessageUnreadCount,
    }),
    [
      posts, companies, comments, likedPostIds, likedCommentIds,
      usefulCompanyIds, savedCompanyIds, reports, notifications,
      unreadNotifications, loading, postsLoading, postsHasMore,
      companiesLoading, companiesHasMore, commentsLoading, commentsHasMore,
      anonymousPreference, setAnonymousPreference,
      getPostById, getCommentsForPostSync, loadCommentsForPost, loadMoreCommentsForPost,
      addPost, addComment, togglePostLike, toggleCommentLike,
      toggleCompanyUseful, toggleCompanySaved, addReport,
      markNotificationRead, markAllNotificationsRead, getUserStats,
      refreshPosts, loadMorePosts, refreshCompanies, loadMoreCompanies,
      messageUnreadCount, refreshMessageUnreadCount,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used within AppProvider");
  }
  return ctx;
}