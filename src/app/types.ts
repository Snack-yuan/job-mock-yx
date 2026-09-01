// 内容类型
export type PostType = 'rant' | 'guide' | 'question';

// 内容卡片
export interface Post {
  id: string;
  type: PostType;
  title: string;
  content: string;
  author: string;
  authorId: string;
  isAnonymous: boolean;
  timestamp: string;
  likes: number;
  comments: number;
  tags: string[];
  company?: string;
}

// 企业避坑
export interface Company {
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

// 评论
export interface Comment {
  id: string;
  postId: string;
  author: string;
  authorId: string;
  isAnonymous: boolean;
  content: string;
  timestamp: string;
  likes: number;
}

// 情绪标签
export interface EmotionTag {
  emoji: string;
  label: string;
  tag: string;
}

// 举报原因
export type ReportReason = 'spam' | 'harassment' | 'misinformation' | 'privacy' | 'other';

// 举报记录
export interface Report {
  id: string;
  targetId: string;
  targetType: 'post' | 'comment';
  reason: ReportReason;
  detail: string;
  reporter: string;
  timestamp: string;
  status: 'pending' | 'processed' | 'dismissed';
}

// 通知
export interface Notification {
  id: string;
  type: 'like' | 'comment' | 'report' | 'system';
  message: string;
  timestamp: string;
  read: boolean;
  link?: string;
}

// 举报原因选项
export const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'spam', label: '垃圾广告' },
  { value: 'harassment', label: '人身攻击' },
  { value: 'misinformation', label: '虚假信息' },
  { value: 'privacy', label: '泄露隐私' },
  { value: 'other', label: '其他原因' },
];

// ====== 第二阶段新增类型 ======

// 会话
export interface Conversation {
  id: string;
  otherUserId: string;
  otherNickname: string;
  otherAvatar: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

// 消息
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  senderNickname: string;
  senderAvatar: string;
  content: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

// 好友
export interface Friend {
  userId: string;
  nickname: string;
  avatar: string;
  online: boolean;
  createdAt: string;
}

// 好友请求
export interface FriendRequest {
  requestId: string;
  fromUserId: string;
  fromNickname: string;
  fromAvatar: string;
  createdAt: string;
}

// 热点搜索
export interface HotSearchItem {
  postId: string;
  title: string;
  heatScore: number;
  likesCount: number;
  commentsCount: number;
  createdAt: string;
}

// 埋点事件
export interface TrackEvent {
  eventType: string;
  targetType?: string;
  targetId?: string;
  pageName?: string;
  extraData?: string;
  durationSeconds?: number;
  sessionId: string;
  timestamp: string;
}
