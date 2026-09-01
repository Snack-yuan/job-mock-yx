import { useState, useEffect } from 'react';
import { Users, ArrowLeft, UserPlus, Circle, Check, X } from 'lucide-react';
import { friendApi, messageApi } from '../services/api';
import { Friend, FriendRequest } from '../types';
import { ChatRoom } from './ChatRoom';
import { Conversation } from '../types';
import { toast } from 'sonner';

interface FriendListProps {
  onBack: () => void;
}

export function FriendList({ onBack }: FriendListProps) {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedConv, setSelectedConv] = useState<Conversation | null>(null);
  const [showRequests, setShowRequests] = useState(false);

  const loadData = async () => {
    setLoading(true);
    try {
      const [friendsData, requestsData] = await Promise.all([
        friendApi.getFriends(),
        friendApi.getPendingRequests(),
      ]);
      setFriends(friendsData);
      setPendingRequests(requestsData);
    } catch (e) {
      console.error('Failed to load friends', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAccept = async (requestId: string) => {
    try {
      await friendApi.handleFriendRequest(requestId, 'accept');
      toast.success('已添加好友');
      loadData();
    } catch (e: any) {
      toast.error(e.message || '操作失败');
    }
  };

  const handleReject = async (requestId: string) => {
    try {
      await friendApi.handleFriendRequest(requestId, 'reject');
      toast.success('已拒绝');
      loadData();
    } catch (e: any) {
      toast.error(e.message || '操作失败');
    }
  };

  const handleChat = async (friend: Friend) => {
    try {
      const conv = await messageApi.createConversation(friend.userId);
      setSelectedConv(conv);
    } catch (e: any) {
      toast.error(e.message || '创建会话失败');
    }
  };

  if (selectedConv) {
    return (
      <ChatRoom
        conversation={selectedConv}
        onBack={() => setSelectedConv(null)}
      />
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-gray-200 dark:border-gray-700">
        <button onClick={onBack} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full">
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-lg font-semibold">我的好友</h2>
        {pendingRequests.length > 0 && (
          <button
            onClick={() => setShowRequests(!showRequests)}
            className="ml-auto text-sm text-blue-500 flex items-center gap-1"
          >
            <UserPlus size={16} />
            好友请求 ({pendingRequests.length})
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {loading ? (
          <div className="flex justify-center py-8 text-gray-500">加载中...</div>
        ) : (
          <>
            {/* Pending Requests Section */}
            {showRequests && pendingRequests.length > 0 && (
              <div className="border-b border-gray-100 dark:border-gray-800">
                <div className="px-4 py-2 text-xs text-gray-500 font-medium">好友请求</div>
                {pendingRequests.map((req) => (
                  <div key={req.requestId} className="flex items-center gap-3 px-4 py-3">
                    <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900 flex items-center justify-center text-yellow-600 font-medium text-sm">
                      {req.fromNickname.charAt(0)}
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium">{req.fromNickname}</span>
                      <p className="text-xs text-gray-400">请求添加好友</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleAccept(req.requestId)}
                        className="w-8 h-8 rounded-full bg-green-100 dark:bg-green-900 text-green-600 flex items-center justify-center hover:bg-green-200"
                      >
                        <Check size={16} />
                      </button>
                      <button
                        onClick={() => handleReject(req.requestId)}
                        className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900 text-red-600 flex items-center justify-center hover:bg-red-200"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Friends List */}
            {friends.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                <Users size={48} className="mb-3" />
                <p className="text-sm">暂无好友</p>
                <p className="text-xs mt-1">在评论区点击用户头像即可添加好友</p>
              </div>
            ) : (
              <div>
                <div className="px-4 py-2 text-xs text-gray-500 font-medium">好友列表 ({friends.length})</div>
                {friends.map((friend) => (
                  <div
                    key={friend.userId}
                    onClick={() => handleChat(friend)}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                  >
                    <div className="relative">
                      <div className="w-10 h-10 rounded-full bg-blue-100 dark:bg-blue-900 flex items-center justify-center text-blue-600 font-medium text-sm">
                        {friend.nickname.charAt(0)}
                      </div>
                      <Circle
                        size={10}
                        className={`absolute -bottom-0.5 -right-0.5 ${
                          friend.online ? 'text-green-500 fill-green-500' : 'text-gray-400 fill-gray-400'
                        }`}
                      />
                    </div>
                    <div className="flex-1">
                      <span className="text-sm font-medium">{friend.nickname}</span>
                      <p className="text-xs text-gray-400">{friend.online ? '在线' : '离线'}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}