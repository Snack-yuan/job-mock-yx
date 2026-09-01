import { useState, useEffect, useCallback } from 'react';
import { PenSquare, RefreshCw } from 'lucide-react';
import { PostCard } from './PostCard';
import { hotTopics } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { useInfiniteScroll, InfiniteScrollLoader } from '../hooks/useInfiniteScroll';
import { tracker } from '../services/tracking';

interface RantPageProps {
  onPostClick: (postId: string) => void;
  onCreatePost: () => void;
}

export function RantPage({ onPostClick, onCreatePost }: RantPageProps) {
  const { posts, postsLoading, postsHasMore, loadMorePosts, refreshPosts } = useApp();
  const [activeTag, setActiveTag] = useState<string>('hot');
  const [refreshing, setRefreshing] = useState(false);

  const triggerSearch = useCallback(
    (tag: string) => {
      refreshPosts({ type: 'rant', tag });
    },
    [refreshPosts],
  );

  // 标签变化时刷新数据
  useEffect(() => {
    triggerSearch(activeTag);
  }, [activeTag, triggerSearch]);

  const handleRefresh = async () => {
    setRefreshing(true);
    setActiveTag('hot');
    await refreshPosts({ type: 'rant', tag: 'hot' });
    setRefreshing(false);
  };

  const { containerRef, sentinelRef } = useInfiniteScroll({
    hasMore: postsHasMore,
    loading: postsLoading,
    onLoadMore: loadMorePosts,
  });

  // Track page view
  useEffect(() => {
    tracker.trackPageView('rant');
  }, []);

  const handleTagClick = (tag: string) => {
    setActiveTag(tag);
    tracker.trackTagClick(tag);
  };

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-red-50/30 to-pink-50/20">
      <div className="bg-gradient-to-br from-red-500 via-pink-500 to-rose-500 sticky top-0 z-10 shadow-lg">
        <div className="px-5 pt-8 pb-3 flex items-center justify-between">
          <div>
            <h1 className="text-white">吐槽广场</h1>
            <p className="text-white/90 text-sm mt-1">一起说说那些让人无语的事</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 active:scale-90 transition-all"
          >
            <RefreshCw className={`w-5 h-5 text-white ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="px-5 pb-5 overflow-x-auto">
          <div className="flex gap-3 min-w-max">
            {hotTopics.map((topic) => (
              <button
                key={topic.tag}
                onClick={() => handleTagClick(topic.tag)}
                className={`flex items-center gap-2 px-5 py-3 rounded-full border-2 transition-all whitespace-nowrap shadow-md active:scale-95 ${
                  activeTag === topic.tag
                    ? 'bg-white text-red-600 border-white scale-105'
                    : 'bg-white/20 backdrop-blur text-white border-white/30 hover:bg-white/30'
                }`}
              >
                <span className="text-lg">{topic.emoji}</span>
                <span className="text-sm">{topic.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto">
        {posts.length === 0 && !postsLoading ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className="text-6xl mb-4">😶</div>
            <p className="text-gray-600 text-center mb-2">这个分类还没有内容</p>
            <p className="text-gray-500 text-sm text-center">来发第一条吐槽吧</p>
          </div>
        ) : (
          <div className="bg-white shadow-sm rounded-t-3xl mt-2">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} onClick={() => onPostClick(post.id)} />
            ))}
            <InfiniteScrollLoader
              loading={postsLoading}
              hasMore={postsHasMore}
              sentinelRef={sentinelRef}
              loadingText="加载中..."
              noMoreText="— 没有更多了 —"
            />
          </div>
        )}
      </div>

      <button
        aria-label="发布吐槽"
        onClick={onCreatePost}
        className="fixed bottom-24 right-6 w-16 h-16 bg-gradient-to-br from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 active:scale-95 text-white rounded-full shadow-2xl flex items-center justify-center transition-all z-40 hover:shadow-red-500/50"
      >
        <PenSquare className="w-6 h-6" />
      </button>
    </div>
  );
}