import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import { postsApi, commentsApi, companiesApi, reportsApi, authApi, getStoredUser } from "../services/api";
import type { Comment, Company, Notification, Post, PostType, ReportReason } from "../types";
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
  getPostById: (id: string) => Post | undefined;
  getCommentsForPost: (postId: string) => Comment[];
  loadCommentsForPost: (postId: string) => Promise<void>;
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
  refreshPosts: () => Promise<void>;
  refreshCompanies: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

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

/** 过滤乱码字符：替换字符 U+FFFD 或连续?? */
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
    isAnonymous: apiComment.isAnonymous || false,
    content: sanitizeGarbledText(apiComment.content || ""),
    timestamp: formatTimestamp(apiComment.createdAt),
    likes: apiComment.likesCount || 0,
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

  // 初始加载数据
  const refreshPosts = useCallback(async () => {
    try {
      const result = await postsApi.list();
      const mapped = (result.items || []).map(mapApiPostToPost);
      setPosts(mapped);
    } catch (err) {
      console.error("加载帖子失败:", err);
    }
  }, []);

  const refreshCompanies = useCallback(async () => {
    try {
      const result = await companiesApi.list();
      const mapped = (result.items || []).map(mapApiCompanyToCompany);
      setCompanies(mapped);
    } catch (err) {
      console.error("加载企业数据失败:", err);
    }
  }, []);

  useEffect(() => {
    async function init() {
      setLoading(true);
      await Promise.all([refreshPosts(), refreshCompanies()]);
      // 加载用户点赞/收藏/有用状态
      try {
        const [likedPostResult, likedCommentResult, companyStateResult] = await Promise.all([
          postsApi.getLikedIds(),
          commentsApi.getLikedIds(),
          companiesApi.getUserStates(),
        ]);
        setLikedPostIds(new Set(likedPostResult.ids));
        setLikedCommentIds(new Set(likedCommentResult.ids));
        setSavedCompanyIds(new Set(companyStateResult.savedIds));
        setUsefulCompanyIds(new Set(companyStateResult.usefulIds));
      } catch (err) {
        console.error("加载用户状态失败:", err);
      }
      setLoading(false);
    }
    init();
  }, [refreshPosts, refreshCompanies]);

  const getPostById = useCallback((id: string) => posts.find((p) => p.id === id), [posts]);

  const getCommentsForPost = useCallback(
    async (postId: string): Promise<Comment[]> => {
      if (comments[postId]) return comments[postId];
      try {
        const result = await commentsApi.listByPost(postId);
        const mapped = (result.items || []).map(mapApiCommentToComment);
        setComments((prev) => ({ ...prev, [postId]: mapped }));
        return mapped;
      } catch {
        return [];
      }
    },
    [comments],
  );

  const getUserPosts = useCallback(() => {
    const user = getStoredUser();
    if (!user) return [];
    return posts.filter((p) => p.author === user.nickname);
  }, [posts]);

  const getUserComments = useCallback(() => {
    const user = getStoredUser();
    if (!user) return [];
    return Object.values(comments)
      .flat()
      .filter((c) => c.author === user.nickname)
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
        const result = await postsApi.create({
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
        // 刷新评论
        try {
          const result = await commentsApi.listByPost(postId);
          const mapped = (result.items || []).map(mapApiCommentToComment);
          setComments((prev) => ({ ...prev, [postId]: mapped }));
        } catch {}
        // 更新帖子评论数
        setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, comments: p.comments + 1 } : p)));
        toast.success("评论发送成功");
        return { success: true };
      } catch (err: any) {
        toast.error(err.message || "评论失败");
        return { success: false, error: err.message || "评论失败" };
      }
    },
    [toast],
  );

  const togglePostLike = useCallback(
    async (postId: string) => {
      const wasLiked = likedPostIds.has(postId);
      // 乐观更新
      setLikedPostIds((prev) => {
        const next = new Set(prev);
        wasLiked ? next.delete(postId) : next.add(postId);
        return next;
      });
      setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes: p.likes + (wasLiked ? -1 : 1) } : p)));
      try {
        await postsApi.toggleLike(postId);
      } catch {
        // 回滚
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
    const user = getStoredUser();
    if (!user) return { rants: 0, guides: 0, saved: 0, questions: 0, answers: 0 };
    const userPosts = posts.filter((p) => p.author === user.nickname);
    return {
      rants: userPosts.filter((p) => p.type === "rant").length,
      guides: userPosts.filter((p) => p.type === "guide").length,
      saved: savedCompanyIds.size,
      questions: userPosts.filter((p) => p.type === "question").length,
      answers: 0, // 从 API 获取评论数
    };
  }, [posts, savedCompanyIds]);

  // 修复 getCommentsForPost 的类型签名
  const getCommentsForPostSync = useCallback(
    (postId: string): Comment[] => {
      return comments[postId] ?? [];
    },
    [comments],
  );

  const loadCommentsForPost = useCallback(async (postId: string) => {
    try {
      const result = await commentsApi.listByPost(postId);
      const mapped = (result.items || []).map(mapApiCommentToComment);
      setComments((prev) => ({ ...prev, [postId]: mapped }));
    } catch {
      // 静默失败
    }
  }, []);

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
      getPostById,
      getCommentsForPost: getCommentsForPostSync,
      loadCommentsForPost,
      getUserPosts: () => {
        const user = getStoredUser();
        if (!user) return [];
        return posts.filter((p) => p.author === user.nickname);
      },
      getUserComments: () => {
        const user = getStoredUser();
        if (!user) return [];
        return Object.values(comments)
          .flat()
          .filter((c) => c.author === user.nickname)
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
      refreshCompanies,
    }),
    [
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
      getPostById,
      getCommentsForPostSync,
      loadCommentsForPost,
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
      refreshCompanies,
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
