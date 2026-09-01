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
