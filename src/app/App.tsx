import { useState, useEffect, useCallback } from 'react';
import { BottomNav } from './components/BottomNav';
import { HomePage } from './components/HomePage';
import { RantPage } from './components/RantPage';
import { GuidePage } from './components/GuidePage';
import { ProfilePage } from './components/ProfilePage';
import { PostDetail } from './components/PostDetail';
import { CreatePostSheet } from './components/CreatePostSheet';
import { LoginPage } from './components/LoginPage';
import { AppProvider, useApp } from './context/AppContext';
import { ToastProvider } from './components/ToastProvider';
import { getToken, getStoredUser, removeToken, setOnTokenExpired } from './services/api';
import { tracker } from './services/tracking';
import { toast } from 'sonner';

function AppContent() {
  const { getPostById, refreshPosts, refreshCompanies } = useApp();
  const [authenticated, setAuthenticated] = useState<boolean | null>(null);
  const [activeTab, setActiveTab] = useState('home');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [createPostType, setCreatePostType] = useState<'rant' | 'guide' | 'question' | undefined>();

  // 注册 token 过期处理
  useEffect(() => {
    setOnTokenExpired(() => {
      removeToken();
      setAuthenticated(false);
      toast.error('登录已过期，请重新登录');
    });
    return () => {
      setOnTokenExpired(null);
    };
  }, []);

  // 检查登录状态
  useEffect(() => {
    const token = getToken();
    const user = getStoredUser();
    if (token && user) {
      setAuthenticated(true);
    } else {
      setAuthenticated(false);
    }
  }, []);

  const handleLoginSuccess = useCallback(() => {
    setAuthenticated(true);
    // 登录后加载第一页数据
    refreshPosts();
    refreshCompanies();
  }, [refreshPosts, refreshCompanies]);

  const handleLogout = useCallback(() => {
    removeToken();
    window.location.reload();
  }, []);

  const selectedPost = selectedPostId ? getPostById(selectedPostId) : null;

  const handlePostClick = (postId: string) => {
    setSelectedPostId(postId);
  };

  const handleBackFromDetail = () => {
    setSelectedPostId(null);
  };

  const handleCreatePost = (type?: 'rant' | 'guide' | 'question') => {
    setCreatePostType(type);
    setIsCreatePostOpen(true);
  };

  const renderPage = () => {
    if (selectedPost) {
      return <PostDetail post={selectedPost} onBack={handleBackFromDetail} />;
    }

    switch (activeTab) {
      case 'home':
        return <HomePage onPostClick={handlePostClick} onCreatePost={() => handleCreatePost()} />;
      case 'rant':
        return <RantPage onPostClick={handlePostClick} onCreatePost={() => handleCreatePost('rant')} />;
      case 'guide':
        return <GuidePage />;
      case 'profile':
        return <ProfilePage onPostClick={handlePostClick} onLogout={handleLogout} />;
      default:
        return <HomePage onPostClick={handlePostClick} onCreatePost={() => handleCreatePost()} />;
    }
  };

  // 加载中
  if (authenticated === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center">
        <div className="text-center">
          <div className="text-6xl mb-4 animate-bounce">💼</div>
          <p className="text-white/80 text-sm">加载中...</p>
        </div>
      </div>
    );
  }

  // 未登录 → 显示登录页
  if (!authenticated) {
    return <LoginPage onLoginSuccess={handleLoginSuccess} />;
  }

  // 已登录 → 显示主应用
  return (
    <div className="flex flex-col h-screen min-w-[320px] mx-auto bg-white overflow-hidden overflow-x-hidden">
      <div className="flex-1 overflow-hidden">{renderPage()}</div>

      {!selectedPost && <BottomNav activeTab={activeTab} onTabChange={setActiveTab} />}

      <CreatePostSheet
        isOpen={isCreatePostOpen}
        defaultType={createPostType}
        onClose={() => {
          setIsCreatePostOpen(false);
          setCreatePostType(undefined);
        }}
      />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ToastProvider>
        <AppContent />
      </ToastProvider>
    </AppProvider>
  );
}