import { useState } from 'react';
import { X, Send, Heart } from 'lucide-react';
import { feedbackApi } from '../services/api';
import { toast } from 'sonner';

interface FeedbackDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

const FEEDBACK_TYPES = [
  { value: 'suggestion', label: '功能建议', emoji: '💡' },
  { value: 'complaint', label: '使用不满', emoji: '😤' },
  { value: 'bug', label: '问题反馈', emoji: '🐛' },
  { value: 'praise', label: '点赞鼓励', emoji: '❤️' },
  { value: 'other', label: '其他', emoji: '📝' },
];

export function FeedbackDialog({ isOpen, onClose }: FeedbackDialogProps) {
  const [feedbackType, setFeedbackType] = useState('suggestion');
  const [content, setContent] = useState('');
  const [contact, setContact] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!content.trim()) return;
    setSubmitting(true);
    try {
      await feedbackApi.create({
        type: feedbackType,
        content: content.trim(),
        contact: contact.trim() || undefined,
      });
      toast.success('反馈提交成功，感谢你的建议！');
      setContent('');
      setContact('');
      onClose();
    } catch (err: any) {
      toast.error(err.message || '提交失败，请稍后重试');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center" onClick={onClose}>
      <div
        className="bg-white rounded-t-3xl sm:rounded-2xl w-full max-w-md max-h-[85vh] flex flex-col animate-slide-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
              <Heart className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">意见反馈</h3>
              <p className="text-sm text-gray-500 mt-0.5">你的每一条反馈都能让社区变得更好</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-5">
            <label className="block mb-3 text-sm font-medium text-gray-700">反馈类型</label>
            <div className="grid grid-cols-3 gap-2">
              {FEEDBACK_TYPES.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setFeedbackType(type.value)}
                  className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                    feedbackType === type.value
                      ? 'border-purple-500 bg-purple-50 text-purple-700'
                      : 'border-gray-200 hover:border-gray-300 text-gray-600'
                  }`}
                >
                  <span className="text-xl">{type.emoji}</span>
                  <span className="text-xs">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              反馈内容 <span className="text-red-500">*</span>
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="请详细描述你的想法、建议或遇到的问题..."
              maxLength={2000}
              rows={6}
              className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none transition-all text-sm"
            />
            <p className="text-xs text-gray-400 mt-1 text-right">{content.length}/2000</p>
          </div>

          <div className="mb-5">
            <label className="block mb-2 text-sm font-medium text-gray-700">
              联系方式 <span className="text-gray-400">（可选）</span>
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="邮箱或手机号，方便我们联系你"
              maxLength={100}
              className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
            />
            <p className="text-xs text-gray-400 mt-1">填写后我们可以针对你的反馈做进一步沟通</p>
          </div>
        </div>

        <div className="p-5 border-t border-gray-100 bg-gray-50 rounded-b-2xl">
          <button
            onClick={handleSubmit}
            disabled={!content.trim() || submitting}
            className={`w-full flex items-center justify-center gap-2 py-4 rounded-xl transition-all font-medium ${
              content.trim() && !submitting
                ? 'bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 active:scale-[0.98] text-white shadow-lg'
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
          >
            {submitting ? (
              <>
                <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                提交中...
              </>
            ) : (
              <>
                <Send className="w-5 h-5" />
                提交反馈
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}