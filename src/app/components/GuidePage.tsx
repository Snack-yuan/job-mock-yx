import { useState, useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { CompanyCard } from './CompanyCard';
import { useApp } from '../context/AppContext';
import { useInfiniteScroll, InfiniteScrollLoader } from '../hooks/useInfiniteScroll';
import { tracker } from '../services/tracking';

export function GuidePage() {
  const { companies, companiesLoading, companiesHasMore, loadMoreCompanies, refreshCompanies } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshCompanies();
    setRefreshing(false);
  };

  const { containerRef, sentinelRef } = useInfiniteScroll({
    hasMore: companiesHasMore,
    loading: companiesLoading,
    onLoadMore: loadMoreCompanies,
  });

  // Track page view
  useEffect(() => {
    tracker.trackPageView('guide');
  }, []);

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-amber-50/30 to-orange-50/20">
      <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-yellow-500 sticky top-0 z-10 border-b border-orange-200 shadow-lg">
        <div className="px-5 pt-8 pb-6 flex items-center justify-between">
          <div>
            <h1 className="mb-2 text-white">避坑指南</h1>
            <p className="text-sm text-white/90 leading-relaxed">
              真实经历整理
              <br />
              帮你少走弯路、少踩坑
            </p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 active:scale-90 transition-all"
          >
            <RefreshCw className={`w-5 h-5 text-white ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      <div ref={containerRef} className="flex-1 overflow-y-auto p-5">
        {companies.length === 0 && !companiesLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="text-6xl mb-4">🛡️</div>
            <p className="text-gray-600 text-center mb-2">还没有避坑信息</p>
            <p className="text-gray-500 text-sm text-center">快来分享你的经历</p>
          </div>
        ) : (
          <>
            {companies.map((company) => (
              <CompanyCard key={company.id} company={company} />
            ))}
            <InfiniteScrollLoader
              loading={companiesLoading}
              hasMore={companiesHasMore}
              sentinelRef={sentinelRef}
              loadingText="加载中..."
              noMoreText="— 没有更多了 —"
            />
          </>
        )}
      </div>
    </div>
  );
}