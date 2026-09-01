import { useState, useEffect, useRef } from 'react';
import { Search, TrendingUp, Flame } from 'lucide-react';
import { hotSearchApi } from '../services/api';
import { HotSearchItem } from '../types';

interface HotSearchDropdownProps {
  onPostClick: (postId: string) => void;
  onSearch: (keyword: string) => void;
}

export function HotSearchDropdown({ onPostClick, onSearch }: HotSearchDropdownProps) {
  const [hotSearch, setHotSearch] = useState<HotSearchItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const [keyword, setKeyword] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  // Load hot search on focus
  const handleFocus = async () => {
    setVisible(true);
    if (hotSearch.length === 0 && !loading) {
      setLoading(true);
      try {
        const data = await hotSearchApi.getHotSearch();
        setHotSearch(data);
      } catch (e) {
        console.error('Failed to load hot search', e);
      } finally {
        setLoading(false);
      }
    }
  };

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setVisible(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (keyword.trim()) {
      onSearch(keyword.trim());
      setVisible(false);
    }
  };

  const handleHotItemClick = (item: HotSearchItem) => {
    onPostClick(item.postId);
    setVisible(false);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <form onSubmit={handleSubmit}>
        <div className="relative">
          <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            onFocus={handleFocus}
            placeholder="搜索帖子..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-gray-800 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
      </form>

      {/* Dropdown */}
      {visible && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-gray-100 dark:border-gray-700">
            <Flame size={16} className="text-orange-500" />
            <span className="text-sm font-medium text-orange-500">今日热点</span>
          </div>

          {loading ? (
            <div className="p-4 text-center text-gray-500 text-sm">加载中...</div>
          ) : hotSearch.length === 0 ? (
            <div className="p-4 text-center text-gray-400 text-sm">暂无热点数据</div>
          ) : (
            hotSearch.map((item, index) => (
              <div
                key={item.postId}
                onClick={() => handleHotItemClick(item)}
                className="px-3 py-2.5 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer flex items-start gap-2 border-b border-gray-50 dark:border-gray-750 last:border-0"
              >
                <span
                  className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-bold mt-0.5 flex-shrink-0 ${
                    index < 3
                      ? 'bg-orange-500 text-white'
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500'
                  }`}
                >
                  {index + 1}
                </span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm truncate text-gray-900 dark:text-gray-100">{item.title}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-400">
                      <TrendingUp size={12} className="inline mr-0.5" />
                      {item.heatScore.toFixed(0)}
                    </span>
                    <span className="text-xs text-gray-400">{item.commentsCount} 评论</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}