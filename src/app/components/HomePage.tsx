import { useMemo, useState } from 'react';
import { Search, PenSquare, RefreshCw } from 'lucide-react';
import { PostCard } from './PostCard';
import { emotionTags } from '../data/mockData';
import { useApp } from '../context/AppContext';
import { filterPostsByEmotionLabel, filterPostsBySearch } from '../utils/filters';

interface HomePageProps {
  onPostClick: (postId: string) => void;
  onCreatePost: () => void;
}

export function HomePage({ onPostClick, onCreatePost }: HomePageProps) {
  const { posts, refreshPosts } = useApp();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    await refreshPosts();
    setRefreshing(false);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [activeEmotion, setActiveEmotion] = useState<string | null>(null);

  const filteredPosts = useMemo(() => {
    let result = posts;
    result = filterPostsBySearch(result, searchQuery);
    result = filterPostsByEmotionLabel(result, activeEmotion);
    return result;
  }, [posts, searchQuery, activeEmotion]);

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-blue-50/30 to-purple-50/20">
      <div className="bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 sticky top-0 z-10 shadow-lg">
        <div className="px-5 pt-8 pb-3 flex items-start justify-between">
          <div className="flex-1">
            <h2 className="mb-2 text-white">👋 今天求职还顺利吗？</h2>
            <p className="text-white/90 text-sm">不顺也没关系，这里有人懂你。</p>
          </div>
          <button
            onClick={handleRefresh}
            disabled={refreshing}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-white/20 hover:bg-white/30 active:scale-90 transition-all mt-2"
          >
            <RefreshCw className={`w-5 h-5 text-white ${refreshing ? 'animate-spin' : ''}`} />
          </button>
        </div>

        <div className="px-5 pb-5">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索企业 / 话题 / 你关心的问题"
              className="w-full pl-12 pr-4 py-3.5 bg-white/95 backdrop-blur rounded-2xl border-0 focus:outline-none focus:ring-2 focus:ring-white/50 shadow-lg placeholder:text-gray-400"
            />
          </div>
        </div>

        <div className="px-5 pb-5 overflow-x-auto">
          <div className="flex gap-3 min-w-max">
            <button
              onClick={() => setActiveEmotion(null)}
              className={`flex items-center gap-2 px-5 py-3 rounded-full border shadow-md transition-all whitespace-nowrap ${
                activeEmotion === null
                  ? 'bg-white text-blue-600 border-white scale-105'
                  : 'bg-white/95 backdrop-blur hover:bg-white border-white/50'
              }`}
            >
              <span className="text-sm">全部</span>
            </button>
            {emotionTags.map((emotion) => (
              <button
                key={emotion.tag}
                onClick={() =>
                  setActiveEmotion(activeEmotion === emotion.label ? null : emotion.label)
                }
                className={`flex items-center gap-2 px-5 py-3 rounded-full border shadow-md transition-all whitespace-nowrap active:scale-95 ${
                  activeEmotion === emotion.label
                    ? 'bg-white text-blue-600 border-white scale-105'
                    : 'bg-white/95 backdrop-blur hover:bg-white border-white/50'
                }`}
              >
                <span className="text-xl">{emotion.emoji}</span>
                <span className="text-sm">{emotion.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        {filteredPosts.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 px-4">
            <div className="text-6xl mb-4">{searchQuery || activeEmotion ? '🔍' : '🤔'}</div>
            <p className="text-gray-600 text-center mb-2">
              {searchQuery || activeEmotion ? '没有找到匹配的内容' : '这里暂时还没有内容'}
            </p>
            <p className="text-gray-500 text-sm text-center">
              {searchQuery || activeEmotion ? '换个关键词试试' : '不如你来发第一条？'}
            </p>
          </div>
        ) : (
          <div className="bg-white shadow-sm rounded-t-3xl mt-2">
            {filteredPosts.map((post) => (
              <PostCard key={post.id} post={post} onClick={() => onPostClick(post.id)} />
            ))}
          </div>
        )}
      </div>

      <button
        aria-label="创建新帖子"
        onClick={onCreatePost}
        className="fixed bottom-24 right-6 w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 active:scale-95 text-white rounded-full shadow-2xl flex items-center justify-center transition-all z-40 hover:shadow-blue-500/50"
      >
        <PenSquare className="w-6 h-6" />
      </button>
    </div>
  );
}
