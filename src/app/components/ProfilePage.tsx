import { useState, useEffect } from "react";
import {
  FileText,
  Bookmark,
  HelpCircle,
  MessageCircle,
  Bell,
  Settings,
  Shield,
  Flag,
  Info,
  Users,
  ChevronRight,
  ArrowLeft,
  ThumbsUp,
  LogOut,
  Heart,
  Trash2,
} from "lucide-react";
import { useApp } from "../context/AppContext";
import { getStoredUser, clearLocalCache } from "../services/api";
import { CompanyCard } from "./CompanyCard";
import { ConfirmDialog } from "./ConfirmDialog";
import { FeedbackDialog } from "./FeedbackDialog";
import { ConversationList } from "./ConversationList";
import { FriendList } from "./FriendList";

type ProfileView = "main" | "myposts" | "saved" | "myanswers" | "notifications" | "conversations" | "friends" | "anonymity" | "privacy" | "reports" | "about" | "feedback";

interface ProfilePageProps {
  onPostClick?: (postId: string) => void;
  onLogout?: () => void;
}

export function ProfilePage({ onPostClick, onLogout }: ProfilePageProps) {
  const {
    getUserStats,
    getUserPosts,
    getUserComments,
    getSavedCompanyList,
    notifications,
    unreadNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    reports,
    anonymousPreference,
    setAnonymousPreference,
    messageUnreadCount,
    refreshMessageUnreadCount,
  } = useApp();

  const userStats = getUserStats();
  const [view, setView] = useState<ProfileView>("main");
  const [showCommentDetail, setShowCommentDetail] = useState<string | null>(null);
  const [showLogoutDialog, setShowLogoutDialog] = useState(false);
  const [showFeedbackDialog, setShowFeedbackDialog] = useState(false);
  const [showClearCacheDialog, setShowClearCacheDialog] = useState(false);

  // 刷新消息未读数
  useEffect(() => {
    refreshMessageUnreadCount();
  }, [refreshMessageUnreadCount]);

  const handleBack = () => setView("main");

  const renderSubView = () => {
    switch (view) {
      case "myposts":
        return renderMyPosts();
      case "saved":
        return renderSaved();
      case "myanswers":
        return renderMyAnswers();
      case "notifications":
        return renderNotifications();
      case "conversations":
        return <ConversationList onBack={handleBack} />;
      case "friends":
        return <FriendList onBack={handleBack} />;
      case "anonymity":
        return renderAnonymitySettings();
      case "privacy":
        return renderPrivacy();
      case "reports":
        return renderReports();
      case "about":
        return renderAbout();
      case "feedback":
        return null; // 由弹窗处理
      default:
        return null;
    }
  };

  const renderMyPosts = () => {
    const userPosts = getUserPosts();
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header
          title="我发过的"
          onBack={handleBack}
          count={userPosts.length}
        />
        <div className="flex-1 overflow-y-auto">
          {userPosts.length === 0 ? (
            <EmptyState
              emoji="📝"
              text="还没有发过内容"
              subtext="去首页分享你的经历吧"
            />
          ) : (
            <div className="p-4 space-y-3">
              {userPosts.map((post) => (
                <div
                  key={post.id}
                  onClick={() => onPostClick?.(post.id)}
                  className="bg-white rounded-2xl p-4 border border-gray-100 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer">
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-xs px-2.5 py-1 rounded-full text-white ${
                        post.type === "rant"
                          ? "bg-gradient-to-r from-red-500 to-pink-500"
                          : post.type === "guide"
                            ? "bg-gradient-to-r from-amber-500 to-orange-500"
                            : "bg-gradient-to-r from-blue-500 to-cyan-500"
                      }`}>
                      {post.type === "rant" ? "吐槽" : post.type === "guide" ? "避坑" : "提问"}
                    </span>
                    <span className="text-xs text-gray-400">{post.timestamp}</span>
                  </div>
                  <h4 className="text-sm font-medium text-gray-900 mb-1 line-clamp-1">{post.title}</h4>
                  <p className="text-xs text-gray-500 line-clamp-2 mb-2">{post.content}</p>
                  <div className="flex items-center gap-3 text-xs text-gray-400">
                    <span className="flex items-center gap-1">
                      <ThumbsUp className="w-3 h-3" />
                      {post.likes}
                    </span>
                    <span className="flex items-center gap-1">
                      <MessageCircle className="w-3 h-3" />
                      {post.comments}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderSaved = () => {
    const savedCompanies = getSavedCompanyList();
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header
          title="我收藏的"
          onBack={handleBack}
          count={savedCompanies.length}
        />
        <div className="flex-1 overflow-y-auto p-5">
          {savedCompanies.length === 0 ? (
            <EmptyState
              emoji="🔖"
              text="还没有收藏"
              subtext="去避坑指南收藏有用的企业信息"
            />
          ) : (
            savedCompanies.map((company) => (
              <CompanyCard
                key={company.id}
                company={company}
              />
            ))
          )}
        </div>
      </div>
    );
  };

  const renderMyAnswers = () => {
    const userComments = getUserComments();
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <Header
          title="我回答的"
          onBack={handleBack}
          count={userComments.length}
        />
        <div className="flex-1 overflow-y-auto">
          {userComments.length === 0 ? (
            <EmptyState
              emoji="💬"
              text="还没有回答过"
              subtext="去帖子下参与讨论吧"
            />
          ) : (
            <div className="p-4 space-y-3">
              {userComments.map((comment) => (
                <div
                  key={comment.id}
                  onClick={() => onPostClick?.(comment.postId)}
                  className="bg-white rounded-2xl p-4 border border-gray-100 hover:shadow-md active:scale-[0.98] transition-all cursor-pointer">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded">{comment.timestamp}</span>
                    <span className="text-xs text-blue-600 truncate flex-1">回复了：{comment.postTitle}</span>
                  </div>
                  <p className="text-sm text-gray-700 leading-relaxed line-clamp-2">{comment.content}</p>
                  {comment.likes > 0 && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-red-500">
                      <ThumbsUp className="w-3 h-3" />
                      <span>{comment.likes}</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderNotifications = () => {
    const allNotifs = notifications;
    return (
      <div className="flex flex-col h-full bg-gray-50">
        <div className="bg-white border-b border-gray-100 sticky top-0 z-10">
          <div className="flex items-center justify-between px-4 h-14">
            <div className="flex items-center gap-3">
              <button
                onClick={handleBack}
                className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h2 className="text-lg font-semibold">消息中心</h2>
              {unreadNotifications > 0 && <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full">{unreadNotifications} 条未读</span>}
            </div>
            {allNotifs.length > 0 && (
              <button
                onClick={markAllNotificationsRead}
                className="text-sm text-blue-600 hover:text-blue-700 px-3 py-1.5 rounded-lg hover:bg-blue-50 transition-all">
                全部已读
              </button>
            )}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {allNotifs.length === 0 ? (
            <EmptyState
              emoji="🔔"
              text="暂无消息"
              subtext="当你收到回复、点赞或处理结果时会通知你"
            />
          ) : (
            <div className="space-y-1 p-4">
              {allNotifs.map((notif) => (
                <div
                  key={notif.id}
                  onClick={() => markNotificationRead(notif.id)}
                  className={`bg-white rounded-2xl p-4 border transition-all cursor-pointer hover:shadow-sm ${
                    notif.read ? "border-gray-100" : "border-blue-200 bg-blue-50/30"
                  }`}>
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 ${
                        notif.type === "report"
                          ? "bg-red-100"
                          : notif.type === "like"
                            ? "bg-red-100"
                            : notif.type === "comment"
                              ? "bg-blue-100"
                              : "bg-purple-100"
                      }`}>
                      <span className="text-lg">{notif.type === "report" ? "🚩" : notif.type === "like" ? "👍" : notif.type === "comment" ? "💬" : "📢"}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm leading-relaxed ${notif.read ? "text-gray-600" : "text-gray-900 font-medium"}`}>{notif.message}</p>
                      <p className="text-xs text-gray-400 mt-1">{notif.timestamp}</p>
                    </div>
                    {!notif.read && <span className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2" />}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAnonymitySettings = () => (
    <div className="flex flex-col h-full bg-gray-50">
      <Header
        title="匿名设置"
        onBack={handleBack}
      />
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="font-medium text-gray-900">全局匿名发布</h4>
              <p className="text-sm text-gray-500 mt-1">开启后，新发布的帖子默认匿名</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={anonymousPreference}
              onClick={() => setAnonymousPreference(!anonymousPreference)}
              className={`relative w-14 h-7 rounded-full transition-colors flex-shrink-0 ${
                anonymousPreference ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-gray-300"
              }`}>
              <span
                className={`absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                  anonymousPreference ? "translate-x-1" : "translate-x-[-24px]"
                }`}
              />
            </button>
          </div>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl p-4 border border-blue-100">
            <div className="flex items-center gap-2 mb-2">
              👁️
              <span className="text-sm font-medium text-blue-700">匿名状态下，他人将看到：</span>
            </div>
            <p className="text-sm text-blue-600/80">"{getStoredUser()?.nickname || "匿名用户"}"</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">👤 当前身份</h4>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-white text-xl">👤</div>
            <div>
              <p className="font-medium text-gray-900">{getStoredUser()?.nickname || getStoredUser()?.username || "用户"}</p>
              <p className="text-sm text-gray-500">ID: {getStoredUser().id}</p>
            </div>
          </div>
          <div className="mt-4 p-3 bg-amber-50 rounded-xl border border-amber-200">
            <p className="text-xs text-amber-700">匿名发布仅对其他用户隐藏你的身份，平台仍可追溯到真实用户。</p>
          </div>
        </div>
      </div>
    </div>
  );

  const renderPrivacy = () => (
    <div className="flex flex-col h-full bg-gray-50">
      <Header
        title="隐私与安全"
        onBack={handleBack}
      />
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-600" />
            数据安全
          </h4>
          <ul className="space-y-3 text-sm text-gray-600">
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span>所有数据仅存储在本地浏览器中，不会上传至服务器</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span>匿名发布仅对他人隐藏身份，平台可追溯</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-green-500 mt-0.5">✓</span>
              <span>输入内容经过 XSS 防护处理，防止恶意代码</span>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Trash2 className="w-4 h-4 text-red-500" />
            清空数据缓存
          </h4>
          <p className="text-sm text-gray-600 mb-4">清空你在本设备上发布和保存的所有本地缓存数据，方便你重新开始。后端数据库仍会保留你的历史记录，以便追溯。</p>
          <button
            onClick={() => setShowClearCacheDialog(true)}
            className="w-full py-3 bg-red-50 hover:bg-red-100 active:scale-[0.98] text-red-600 rounded-xl border border-red-200 transition-all text-sm font-medium">
            清空数据缓存
          </button>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
            <Info className="w-4 h-4 text-gray-500" />
            隐私说明
          </h4>
          <p className="text-sm text-gray-600 leading-relaxed">
            你的所有数据均存储在后端服务器中，本地仅缓存展示数据。清空缓存不会影响后端数据库的历史记录，管理员可随时追溯。
          </p>
        </div>
      </div>
    </div>
  );

  const renderReports = () => (
    <div className="flex flex-col h-full bg-gray-50">
      <Header
        title="举报与反馈"
        onBack={handleBack}
        count={reports.length}
      />
      <div className="flex-1 overflow-y-auto">
        {reports.length === 0 ? (
          <EmptyState
            emoji="🚩"
            text="暂无举报记录"
            subtext="在帖子详情页可以举报不当内容"
          />
        ) : (
          <div className="p-4 space-y-3">
            {reports.map((report) => (
              <div
                key={report.id}
                className="bg-white rounded-2xl p-4 border border-gray-100">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs text-gray-400">{report.timestamp}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      report.status === "pending"
                        ? "bg-amber-100 text-amber-700"
                        : report.status === "processed"
                          ? "bg-green-100 text-green-700"
                          : "bg-gray-100 text-gray-600"
                    }`}>
                    {report.status === "pending" ? "处理中" : report.status === "processed" ? "已处理" : "已驳回"}
                  </span>
                </div>
                <p className="text-sm text-gray-700 mb-1">
                  举报类型：
                  {report.reason === "spam"
                    ? "垃圾广告"
                    : report.reason === "harassment"
                      ? "人身攻击"
                      : report.reason === "misinformation"
                        ? "虚假信息"
                        : report.reason === "privacy"
                          ? "泄露隐私"
                          : "其他原因"}
                </p>
                {report.detail && <p className="text-xs text-gray-500">补充说明：{report.detail}</p>}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  const renderAbout = () => (
    <div className="flex flex-col h-full bg-gray-50">
      <Header
        title="关于我们"
        onBack={handleBack}
      />
      <div className="flex-1 overflow-y-auto p-5 space-y-4">
        <div className="bg-white rounded-2xl p-8 border border-gray-100 text-center">
          <div className="text-5xl mb-4">💼</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">求职吐槽社区</h3>
          <p className="text-sm text-gray-500 mb-4">v0.1.0 · 开发阶段</p>
          <p className="text-sm text-gray-600 leading-relaxed">
            一个为求职者打造的轻量级社区，帮助求职者在匿名/实名环境下分享面试经历、企业避坑信息与求职提问。
          </p>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3">核心功能</h4>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">😤 吐槽面试经历，获得情感共鸣</li>
            <li className="flex items-center gap-2">🛡️ 分享企业避坑信息，帮助他人</li>
            <li className="flex items-center gap-2">❓ 提问求职问题，获得解答</li>
            <li className="flex items-center gap-2">💬 一对一私信沟通，添加好友交流</li>
            <li className="flex items-center gap-2">🔥 今日热点搜索，查看热门内容</li>
            <li className="flex items-center gap-2">🔍 搜索企业评价，提前避坑</li>
            <li className="flex items-center gap-2">📊 基于用户行为的个性化推荐</li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3">技术栈</h4>
          <div className="flex flex-wrap gap-2">
            {["React 18", "TypeScript", "Vite 6", "Tailwind CSS 4", "Radix UI", "Lucide"].map((tech) => (
              <span
                key={tech}
                className="text-xs px-3 py-1.5 bg-gradient-to-r from-blue-50 to-purple-50 text-purple-700 rounded-full border border-purple-100">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-gray-100">
          <h4 className="font-medium text-gray-900 mb-3">联系我们</h4>
          <p className="text-sm text-gray-600">如有任何问题或建议，请在帖子详情页使用举报反馈功能，我们会认真处理每一条反馈。</p>
        </div>
      </div>
    </div>
  );

  if (view !== "main") {
    return renderSubView();
  }

  const menuSections = [
    {
      title: "我的内容",
      items: [
        { icon: FileText, label: "我发过的", count: userStats.rants + userStats.guides + userStats.questions, view: "myposts" as ProfileView },
        { icon: Bookmark, label: "我收藏的", count: userStats.saved, view: "saved" as ProfileView },
        { icon: HelpCircle, label: "我问过的", count: userStats.questions, view: "myposts" as ProfileView },
        { icon: MessageCircle, label: "我回答的", count: userStats.answers, view: "myanswers" as ProfileView },
      ],
    },
    {
      title: "社交",
      items: [
        { icon: MessageCircle, label: "我的消息", badge: messageUnreadCount, view: "conversations" as ProfileView },
        { icon: Users, label: "我的好友", count: undefined, view: "friends" as ProfileView },
      ],
    },
    {
      title: "通知",
      items: [{ icon: Bell, label: "消息中心", badge: unreadNotifications, view: "notifications" as ProfileView }],
    },
    {
      title: "设置",
      items: [
        { icon: Settings, label: "匿名设置", view: "anonymity" as ProfileView },
        { icon: Shield, label: "隐私与安全", view: "privacy" as ProfileView },
        { icon: Heart, label: "意见反馈", view: "feedback" as ProfileView },
        { icon: Flag, label: "举报记录", view: "reports" as ProfileView },
        { icon: Info, label: "关于我们", view: "about" as ProfileView },
      ],
    },
  ];

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-gray-50 to-blue-50/20">
      <div className="bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-6 shadow-xl">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-20 h-20 bg-white/90 backdrop-blur rounded-full flex items-center justify-center text-3xl shadow-lg">👤</div>
          <div className="flex-1">
            <h2 className="text-white mb-1.5">{getStoredUser()?.nickname || getStoredUser()?.username || "用户"}</h2>
            <div className="flex items-center gap-2">
              <span className="text-white/90 text-sm">已实名</span>
              <span className="w-1 h-1 bg-white/50 rounded-full"></span>
              <span className="text-white/70 text-xs">ID: {getStoredUser().id}</span>
            </div>
          </div>
        </div>

        <div className="bg-white/15 backdrop-blur-lg rounded-2xl p-5 border border-white/20 shadow-lg">
          <div className="grid grid-cols-3 gap-4">
            <button
              onClick={() => setView("myposts")}
              className="text-center group cursor-pointer">
              <div className="text-3xl mb-1.5 text-white group-hover:scale-110 transition-transform">
                {userStats.rants + userStats.guides + userStats.questions}
              </div>
              <div className="text-sm text-white/80">全部内容</div>
            </button>
            <button
              onClick={() => setView("saved")}
              className="text-center border-x border-white/20 group cursor-pointer">
              <div className="text-3xl mb-1.5 text-white group-hover:scale-110 transition-transform">{userStats.saved}</div>
              <div className="text-sm text-white/80">收藏</div>
            </button>
            <button
              onClick={() => setView("notifications")}
              className="text-center group cursor-pointer relative">
              <div className="text-3xl mb-1.5 text-white group-hover:scale-110 transition-transform">{userStats.answers}</div>
              <div className="text-sm text-white/80">回答</div>
              {unreadNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg">
                  {unreadNotifications > 9 ? "9+" : unreadNotifications}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-20">
        {menuSections.map((section) => (
          <div
            key={section.title}
            className="mt-4">
            <div className="px-5 py-2">
              <h3 className="text-sm text-gray-500">{section.title}</h3>
            </div>
            <div className="bg-white mx-4 rounded-2xl shadow-sm overflow-hidden border border-gray-100">
              {section.items.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.label}
                    onClick={() => {
                      if (item.view === "feedback") {
                        setShowFeedbackDialog(true);
                      } else {
                        setView(item.view);
                      }
                    }}
                    className="w-full flex items-center justify-between px-5 py-4 border-b border-gray-50 last:border-b-0 hover:bg-gradient-to-r hover:from-blue-50/50 hover:to-purple-50/50 active:from-blue-100/50 active:to-purple-100/50 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <span className="text-gray-700 group-hover:text-gray-900">{item.label}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      {"count" in item && item.count !== undefined && item.count > 0 && (
                        <span className="text-sm text-gray-500 bg-gray-100 px-2.5 py-1 rounded-lg tabular-nums">{item.count}</span>
                      )}
                      {"badge" in item && item.badge !== undefined && item.badge > 0 && (
                        <span className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs px-2.5 py-1 rounded-full shadow-sm">{item.badge}</span>
                      )}
                      <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-500 group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* 退出登录 */}
        {onLogout && (
          <div className="mt-4 mb-8 mx-4">
            <button
              onClick={() => setShowLogoutDialog(true)}
              className="w-full flex items-center justify-center gap-2 py-4 bg-white rounded-2xl border border-red-100 text-red-500 hover:bg-red-50 active:scale-[0.98] transition-all shadow-sm">
              <LogOut className="w-5 h-5" />
              <span className="font-medium">退出登录</span>
            </button>
          </div>
        )}

        <ConfirmDialog
          open={showLogoutDialog}
          onOpenChange={setShowLogoutDialog}
          title="退出登录"
          description="确定要退出当前账号吗？退出后需要重新登录才能使用。"
          confirmText="退出"
          cancelText="取消"
          variant="danger"
          onConfirm={() => {
            onLogout?.();
            setShowLogoutDialog(false);
          }}
        />

        <ConfirmDialog
          open={showClearCacheDialog}
          onOpenChange={setShowClearCacheDialog}
          title="清空数据缓存"
          description="确定要清空本设备上的所有缓存数据吗？清空后你的帖子、评论和收藏将不会在本地显示，但后端数据库仍会保留历史记录，管理员可随时追溯。"
          confirmText="清空缓存"
          cancelText="取消"
          variant="danger"
          onConfirm={() => {
            clearLocalCache();
            setShowClearCacheDialog(false);
            window.location.reload();
          }}
        />

        <FeedbackDialog
          isOpen={showFeedbackDialog}
          onClose={() => setShowFeedbackDialog(false)}
        />
      </div>
    </div>
  );
}

// 子组件
function Header({ title, onBack, count }: { title: string; onBack: () => void; count?: number }) {
  return (
    <div className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
      <div className="flex items-center gap-3 px-4 h-14">
        <button
          onClick={onBack}
          className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h2 className="text-lg font-semibold">{title}</h2>
        {count !== undefined && <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">{count}</span>}
      </div>
    </div>
  );
}

function EmptyState({ emoji, text, subtext }: { emoji: string; text: string; subtext: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4">
      <div className="text-6xl mb-4">{emoji}</div>
      <p className="text-gray-600 text-center mb-2">{text}</p>
      <p className="text-gray-500 text-sm text-center">{subtext}</p>
    </div>
  );
}
