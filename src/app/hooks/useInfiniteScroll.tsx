import { useEffect, useRef, useCallback, type RefObject } from 'react';

interface UseInfiniteScrollOptions {
  /** 是否还有更多数据 */
  hasMore: boolean;
  /** 是否正在加载 */
  loading: boolean;
  /** 加载更多数据的回调 */
  onLoadMore: () => void;
  /** 距离底部多少像素触发加载（默认 200） */
  threshold?: number;
}

/**
 * 无限滚动 Hook
 * 监听容器滚动到底部时自动触发 onLoadMore
 */
export function useInfiniteScroll({ hasMore, loading, onLoadMore, threshold = 200 }: UseInfiniteScrollOptions) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const onLoadMoreRef = useRef(onLoadMore);
  onLoadMoreRef.current = onLoadMore;

  const handleScroll = useCallback(() => {
    if (!hasMore || loading) return;
    const container = containerRef.current;
    if (!container) return;

    const { scrollTop, scrollHeight, clientHeight } = container;
    if (scrollHeight - scrollTop - clientHeight < threshold) {
      onLoadMoreRef.current();
    }
  }, [hasMore, loading, threshold]);

  // IntersectionObserver 方式（更推荐）
  useEffect(() => {
    if (!hasMore || loading) return;
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore && !loading) {
          onLoadMoreRef.current();
        }
      },
      { rootMargin: `${threshold}px` },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loading, threshold]);

  // 滚动监听方式（兜底）
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    container.addEventListener('scroll', handleScroll, { passive: true });
    return () => container.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

  return { containerRef, sentinelRef };
}

/** 底部加载指示器组件 */
export function InfiniteScrollLoader({
  loading,
  hasMore,
  sentinelRef,
  empty = false,
  loadingText = '加载中...',
  noMoreText = '— 没有更多了 —',
  emptyText = '暂无内容',
}: {
  loading: boolean;
  hasMore: boolean;
  sentinelRef: RefObject<HTMLDivElement | null>;
  empty?: boolean;
  loadingText?: string;
  noMoreText?: string;
  emptyText?: string;
}) {
  if (empty && !loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 px-4">
        <div className="text-6xl mb-4">🤔</div>
        <p className="text-gray-500 text-sm">{emptyText}</p>
      </div>
    );
  }

  return (
    <div ref={sentinelRef} className="flex items-center justify-center py-6">
      {loading ? (
        <div className="flex items-center gap-2 text-gray-400 text-sm">
          <div className="w-5 h-5 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
          <span>{loadingText}</span>
        </div>
      ) : hasMore ? (
        <span className="text-gray-300 text-sm">上滑加载更多</span>
      ) : (
        <span className="text-gray-300 text-sm">{noMoreText}</span>
      )}
    </div>
  );
}
