import { useState, useEffect } from 'react';
import { MessageCircle, ArrowLeft } from 'lucide-react';
import { messageApi } from '../services/api';
import { Conversation } from '../types';
import { ChatRoom } from './ChatRoom';

interface ConversationListProps {
  onBack: () => void;
}

export function ConversationList({ onBack }: ConversationListProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const data = await messageApi.getConversations();
      setConversations(data);
    } catch (e) {
      console.error('Failed to load conversations', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConversations();
  }, []);

  if (selectedConv) {
    return (
      <ChatRoom
        conversation={selectedConv}
        onBack={() => {
          setSelectedConv(null);
          loadConversations();
        }}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
        <button onClick={onBack} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-lg font-semibold">我的消息</h2>
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-8 text-gray-500">加载中...</div>
        ) : conversations.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-400">
            <MessageCircle size={48} className="mb-3" />
            <p className="text-sm">暂无消息</p>
            <p className="text-xs mt-1">在评论区点击用户头像即可发起私信</p>
          </div>
        ) : (
          conversations.map((conv) => (
            <div
              key={conv.id}
              onClick={() => setSelectedConv(conv)}
              className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-100 dark:border-gray-800"
            >
              <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 font-medium text-sm flex-shrink-0">
                {conv.otherNickname.charAt(0)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-sm truncate">{conv.otherNickname}</span>
                  {conv.lastMessageAt && (
                    <span className="text-xs text-gray-400 flex-shrink-0 ml-2">
                      {new Date(conv.lastMessageAt).toLocaleDateString('zh-CN', { month: 'short', day: 'numeric' })}
                    </span>
                  )}
                </div>
                <p className="text-xs text-gray-500 truncate mt-0.5">{conv.lastMessage || '暂无消息'}</p>
              </div>
              {conv.unreadCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center flex-shrink-0">
                  {conv.unreadCount > 99 ? '99+' : conv.unreadCount}
                </span>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}