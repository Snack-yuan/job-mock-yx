import { useState, useEffect } from 'react';
import { ArrowLeft, ThumbsUp, MessageCircle, Share2, Flag, X, UserPlus } from 'lucide-react';
import { quickReplies } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { friendApi, messageApi } from '../services/api';
import { getStoredUser } from '../services/api';
import { tracker } from '../services/tracking';
import { useInfiniteScroll, InfiniteScrollLoader } from '../hooks/useInfiniteScroll';
import { REPORT_REASONS } from '../types';
import type { Post, ReportReason } from '../types';
import { toast } from 'sonner';

interface PostDetailProps {
  post: Post;
  onBack: () => void;
}

export function PostDetail({ post, onBack }: PostDetailProps) {
  const currentUser = getStoredUser();
  const isOwnPost = currentUser && post.authorId === currentUser.id;
  const {
    getCommentsForPost,
    addComment,
    togglePostLike,
    toggleCommentLike,
    likedPostIds,
    likedCommentIds,
    addReport,
    loadCommentsForPost,
    loadMoreCommentsForPost,
    commentsLoading,
    commentsHasMore,
  } = useApp();

  const postComments = getCommentsForPost(post.id);
  const liked = likedPostIds.has(post.id);

  // 加载评论第一页
  useEffect(() => {
    if (postComments.length === 0) {
      loadCommentsForPost(post.id);
    }
  }, [post.id, loadCommentsForPost]);

  const { containerRef, sentinelRef } = useInfiniteScroll({
    hasMore: commentsHasMore[post.id] ?? false,
    loading: commentsLoading[post.id] ?? false,
    onLoadMore: () => loadMoreCommentsForPost(post.id),
  });

  const [comment, setComment] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>('spam');
  const [reportDetail, setReportDetail] = useState('');

  // Track page view
  useEffect(() => {
    tracker.trackPageView('post_detail');
    tracker.trackPostClick(post.id, post.type, 'detail');
  }, [post.id, post.type]);

  const handleQuickReply = (reply: string) => {
    setComment(reply);
    setSubmitError('');
  };

  const handleStartChat = async (authorId: string, authorName: string) => {
    try {
      const conv = await messageApi.createConversation(authorId);
      toast.success(`已创建与 ${authorName} 的会话`);
      // 这里可以打开聊天窗口，但是在当前布局下需要父组件处理
      // 暂时只创建会话
    } catch (e: any) {
      toast.error(e.message || '创建会话失败');
    }
  };

  const handleAddFriend = async (authorId: string, authorName: string) => {
    try {
      await friendApi.sendFriendRequest(authorId);
      toast.success(`已向 ${authorName} 发送好友请求`);
    } catch (e: any) {
      toast.error(e.message || '发送好友请求失败');
    }
  };

  const handleSubmitComment = async () => {
    const result = await addComment(post.id, comment);
    if (result.success) {
      setComment('');
      setSubmitError('');
    } else {
      setSubmitError(result.error ?? '发送失败');
    }
  };

  const handleShare = async () => {
    const shareText = `${post.title}\n\n${post.content.slice(0, 100)}...`;
    if (navigator.share) {
      try {
        await navigator.share({ title: post.title, text: shareText });
      } catch {
        // 用户取消分享
      }
    } else {
      await navigator.clipboard.writeText(shareText);
    }
  };

  const handleReportSubmit = () => {
    addReport(post.id, 'post', reportReason, reportDetail);
    setShowReportDialog(false);
    setReportReason('spam');
    setReportDetail('');
  };

  const handleReportClick = () => {
    setShowReportDialog(true);
    setReportReason('spam');
    setReportDetail('');
  };

  const getTypeLabel = (type: Post['type']) => {
    switch (type) {
      case 'rant':
        return '【吐槽】';
      case 'guide':
        return '【避坑】';
      case 'question':
        return '【提问】';
      default:
        return '';
    }
  };

  const getTypeBadgeColor = (type: Post['type']) => {
    switch (type) {
      case 'rant':
        return 'bg-gradient-to-r from-red-500 to-pink-500 text-white';
      case 'guide':
        return 'bg-gradient-to-r from-amber-500 to-orange-500 text-white';
      case 'question':
        return 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white';
      default:
        return '';
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <div className="bg-white border-b border-gray-100 sticky top-0 z-10 shadow-sm">
        <div className="flex items-center gap-3 px-4 h-14">
          <button
            aria-label="返回上一页"
            onClick={onBack}
            className="w-9 h-9 flex items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h2>详情</h2>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto pb-4">
        <div className="bg-white p-5 border-b-8 border-gray-100">
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs px-3 py-1.5 rounded-full shadow-sm ${getTypeBadgeColor(post.type)}`}>
              {getTypeLabel(post.type)}
            </span>
            {post.company && (
              <span className="text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded">@{post.company}</span>
            )}
          </div>

          <h2 className="mb-4">{post.title}</h2>
          <p className="text-gray-700 mb-5 leading-relaxed">{post.content}</p>

          <div className="flex flex-wrap gap-2 mb-5">
            {post.tags.map((tag, index) => (
              <span
                key={`${post.id}-${index}`}
                className="text-xs px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-50 to-blue-50 text-purple-700 border border-purple-100"
              >
                #{tag}
              </span>
            ))}
          </div>

          <div className="flex items-center justify-between text-sm text-gray-500 mb-5 pb-5 border-b border-gray-100">
            <div className="flex items-center gap-2">
              <span className="text-gray-700">{post.author}{isOwnPost ? ' ·我' : ''}</span>
              <span className="text-gray-300">·</span>
              <span>{post.timestamp}</span>
            </div>
            {post.type === 'question' && (
              <span className="text-xs text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full">
                已有 {post.comments} 位求职人看过
              </span>
            )}
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => {
                togglePostLike(post.id);
                tracker.trackAction('like', 'post', post.id);
              }}
              className={`flex items-center gap-2 px-5 py-3 rounded-full border-2 transition-all ${
                liked
                  ? 'border-red-500 bg-gradient-to-r from-red-50 to-pink-50 text-red-600 scale-105'
                  : 'border-gray-200 hover:border-red-300 hover:bg-red-50/50'
              }`}
            >
              <ThumbsUp className="w-4 h-4" />
              <span className="text-sm">我懂你 {post.likes}</span>
            </button>
            <button
              onClick={() => document.getElementById('comment-input')?.focus()}
              className="flex items-center gap-2 px-5 py-3 rounded-full border-2 border-gray-200 hover:border-blue-300 hover:bg-blue-50/50 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              <span className="text-sm">一起说</span>
            </button>
            <button
              aria-label="分享此帖子"
              onClick={handleShare}
              className="flex items-center justify-center w-11 h-11 rounded-full border-2 border-gray-200 hover:border-purple-300 hover:bg-purple-50/50 transition-all"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="bg-white p-4 border-b border-gray-100">
            <p className="text-sm text-gray-600 mb-3">快速回复</p>
            <div className="flex flex-wrap gap-2">
              {quickReplies.map((reply) => (
                <button
                  key={reply}
                  onClick={() => handleQuickReply(reply)}
                  className="px-4 py-2 bg-gradient-to-r from-blue-50 to-purple-50 hover:from-blue-100 hover:to-purple-100 active:scale-95 rounded-full text-sm text-gray-700 border border-blue-100 transition-all"
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>

        <div className="bg-white">
          <div className="px-5 py-4 border-b border-gray-100">
            <h3 className="flex items-center gap-2">
              评论
              <span className="text-sm text-gray-500 bg-gray-100 px-2 py-0.5 rounded-full">
                {postComments.length}
              </span>
            </h3>
          </div>

          {postComments.length === 0 && !(commentsLoading[post.id] ?? false) ? (
            <div className="flex flex-col items-center justify-center py-16">
              <div className="text-5xl mb-3">💬</div>
              <p className="text-gray-600 text-sm mb-1">还没有回答</p>
              <p className="text-gray-500 text-xs">但已经有人在路上了</p>
            </div>
          ) : (
            <>
              {postComments.map((item) => {
                const commentLiked = likedCommentIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="px-5 py-4 border-b border-gray-50 hover:bg-gray-50/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative group">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full flex items-center justify-center text-white flex-shrink-0 cursor-pointer"
                          onClick={() => {
                            if (currentUser && item.authorId !== currentUser.id) {
                              handleStartChat(item.authorId, item.author);
                            }
                          }}
                        >
                          👤
                        </div>
                        {currentUser && item.authorId !== currentUser.id && (
                          <div className="absolute -bottom-1 -right-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleAddFriend(item.authorId, item.author);
                              }}
                              className="w-4 h-4 bg-blue-500 rounded-full flex items-center justify-center text-white"
                              title="添加好友"
                            >
                              <UserPlus size={10} />
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1.5">
                          <span className="text-sm text-gray-900">{item.author}{currentUser && item.authorId === currentUser.id ? ' ·我' : ''}</span>
                          <span className="text-xs text-gray-400">{item.timestamp}</span>
                          {currentUser && item.authorId !== currentUser.id && (
                            <button
                              onClick={() => handleStartChat(item.authorId, item.author)}
                              className="text-xs text-blue-500 hover:text-blue-600 ml-auto"
                              title="私信"
                            >
                              私信
                            </button>
                          )}
                        </div>
                        <p className="text-sm text-gray-700 mb-3 leading-relaxed">{item.content}</p>
                        <button
                          onClick={() => {
                            toggleCommentLike(item.id);
                            tracker.trackAction('like', 'comment', item.id);
                          }}
                          className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-lg transition-all ${
                            commentLiked
                              ? 'text-red-600 bg-red-50'
                              : 'text-gray-500 hover:text-red-600 hover:bg-red-50'
                          }`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span className="tabular-nums">{item.likes}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              <InfiniteScrollLoader
                loading={commentsLoading[post.id] ?? false}
                hasMore={commentsHasMore[post.id] ?? false}
                sentinelRef={sentinelRef}
                loadingText="加载更多评论..."
                noMoreText="— 没有更多评论了 —"
              />
            </>
          )}
        </div>

        <div className="bg-white mt-4 p-5">
          <button
            onClick={handleReportClick}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 hover:bg-red-50 px-3 py-2 rounded-lg transition-all w-full"
          >
            <Flag className="w-4 h-4" />
            <div className="text-left">
              <div>内容不合适？点这里反馈</div>
              <p className="text-xs text-gray-400">我们会认真处理</p>
            </div>
          </button>
        </div>

        {/* 举报弹窗 */}
        {showReportDialog && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" onClick={() => setShowReportDialog(false)}>
            <div
              className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md max-h-[80vh] flex flex-col animate-slide-up shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between p-5 border-b border-gray-100">
                <div>
                  <h3 className="text-lg font-semibold">举报内容</h3>
                  <p className="text-sm text-gray-500 mt-0.5">请选择举报原因，我们会认真处理</p>
                </div>
                <button
                  onClick={() => setShowReportDialog(false)}
                  className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">
                <div className="mb-5">
                  <label className="block mb-3 text-sm font-medium text-gray-700">选择举报原因</label>
                  <div className="space-y-2">
                    {REPORT_REASONS.map((reason) => (
                      <button
                        key={reason.value}
                        onClick={() => setReportReason(reason.value)}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-all ${
                          reportReason === reason.value
                            ? 'border-red-500 bg-red-50 text-red-700'
                            : 'border-gray-200 hover:border-gray-300 text-gray-700'
                        }`}
                      >
                        {reason.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mb-4">
                  <label className="block mb-2 text-sm font-medium text-gray-700">
                    补充说明 <span className="text-gray-400">（可选）</span>
                  </label>
                  <textarea
                    value={reportDetail}
                    onChange={(e) => setReportDetail(e.target.value)}
                    placeholder="请详细描述问题..."
                    maxLength={300}
                    rows={4}
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent resize-none transition-all text-sm"
                  />
                  <p className="text-xs text-gray-400 mt-1 text-right">{reportDetail.length}/300</p>
                </div>
                <button
                  onClick={handleReportSubmit}
                  className="w-full py-4 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 active:scale-[0.98] text-white rounded-xl font-medium shadow-lg transition-all"
                >
                  提交举报
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="bg-white border-t border-gray-200 p-4 shadow-2xl">
        {submitError && <p className="text-xs text-red-500 mb-2">{submitError}</p>}
        <div className="flex items-center gap-3">
          <input
            id="comment-input"
            type="text"
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              setSubmitError('');
            }}
            onKeyDown={(e) => e.key === 'Enter' && comment && handleSubmitComment()}
            placeholder={post.type === 'question' ? '我来回答' : '说点什么...'}
            className="flex-1 px-4 py-3 bg-gray-100 rounded-full border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />
          <button
            onClick={handleSubmitComment}
            disabled={!comment.trim()}
            className={`px-6 py-3 rounded-full transition-all ${
              comment.trim()
                ? 'bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 active:scale-95 text-white shadow-lg'
                : 'bg-gray-200 text-gray-400'
            }`}
          >
            发送
          </button>
        </div>
      </div>
    </div>
  );
}