import { useState, useEffect, useRef, useCallback } from 'react';
import { ArrowLeft, Send, Check, CheckCheck } from 'lucide-react';
import { messageApi } from '../services/api';
import { wsManager } from '../services/websocket';
import { getStoredUser } from '../services/api';
import { Conversation, Message } from '../types';

interface ChatRoomProps {
  conversation: Conversation;
  onBack: () => void;
}

export function ChatRoom({ conversation, onBack }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const currentUser = getStoredUser();

  const loadMessages = useCallback(async (pageNum: number) => {
    try {
      const data = await messageApi.getMessages(conversation.id, pageNum, 20);
      if (pageNum === 1) {
        setMessages(data.content || []);
      } else {
        setMessages(prev => [...(data.content || []), ...prev]);
      }
      setHasMore(data.pagination?.hasMore ?? false);
    } catch (e) {
      console.error('Failed to load messages', e);
    } finally {
      setLoading(false);
    }
  }, [conversation.id]);

  useEffect(() => {
    loadMessages(1);
    // Mark as read when opening chat
    messageApi.markRead(conversation.id).catch(() => {});
    // Register WebSocket handler for new messages
    const handler = (data: any) => {
      if (data.conversationId === conversation.id) {
        setMessages(prev => [...prev, data]);
        // Mark read for incoming messages
        messageApi.markRead(conversation.id).catch(() => {});
      }
    };
    wsManager.on('NEW_MESSAGE', handler);
    return () => {
      wsManager.off('NEW_MESSAGE');
    };
  }, [conversation.id, loadMessages]);

  // Auto scroll to bottom when new messages arrive
  useEffect(() => {
    if (page === 1) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages.length, page]);

  const handleSend = async () => {
    const content = input.trim();
    if (!content || sending) return;
    setSending(true);
    setInput('');
    try {
      await messageApi.sendMessage(conversation.id, content);
      await loadMessages(1);
    } catch (e: any) {
      console.error('Failed to send message', e);
      // Revert input
      setInput(content);
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleScroll = () => {
    const container = containerRef.current;
    if (!container || !hasMore || loading) return;
    if (container.scrollTop === 0) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadMessages(nextPage);
    }
  };

  // Load earlier messages on scroll to top
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 p-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <button onClick={onBack} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 font-medium text-sm">
          {conversation.otherNickname.charAt(0)}
        </div>
        <div>
          <span className="font-medium text-sm">{conversation.otherNickname}</span>
        </div>
      </div>

      {/* Messages */}
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50 dark:bg-gray-850"
      >
        {loading && page === 1 ? (
          <div className="flex justify-center py-8 text-gray-500">加载中...</div>
        ) : messages.length === 0 ? (
          <div className="flex justify-center py-8 text-gray-400 text-sm">暂无消息，发送第一条消息吧</div>
        ) : (
          messages.map((msg) => {
            const isMe = msg.senderId === currentUser?.id;
            return (
              <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                <div className="max-w-[75%]">
                  <div className={`rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                    isMe
                      ? 'bg-blue-500 text-white rounded-br-md'
                      : 'bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-bl-md'
                  }`}>
                    {msg.content}
                  </div>
                  <div className={`flex items-center gap-1 mt-1 ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <span className="text-xs text-gray-400">
                      {new Date(msg.createdAt).toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {isMe && (
                      msg.isRead
                        ? <CheckCheck size={14} className="text-blue-500" />
                        : <Check size={14} className="text-gray-400" />
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 p-3 border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="输入消息..."
          maxLength={2000}
          className="flex-1 px-4 py-2 rounded-full bg-gray-100 dark:bg-gray-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          onClick={handleSend}
          disabled={!input.trim() || sending}
          className="w-9 h-9 rounded-full bg-blue-500 text-white flex items-center justify-center disabled:opacity-50 hover:bg-blue-600 transition-colors"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}