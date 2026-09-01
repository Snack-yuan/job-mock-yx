import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { useApp } from "../context/AppContext";
import { LIMITS } from "../utils/validation";
import type { PostType } from "../types";

interface CreatePostSheetProps {
  isOpen: boolean;
  defaultType?: PostType;
  onClose: () => void;
}

export function CreatePostSheet({ isOpen, defaultType, onClose }: CreatePostSheetProps) {
  const { addPost, anonymousPreference } = useApp();
  const [postType, setPostType] = useState<PostType>("rant");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [company, setCompany] = useState("");
  const [isAnonymous, setIsAnonymous] = useState(anonymousPreference);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [submitError, setSubmitError] = useState("");

  useEffect(() => {
    if (isOpen && defaultType) {
      setPostType(defaultType);
    }
  }, [isOpen, defaultType]);

  const postTypes = [
    { value: "rant" as const, label: "吐槽一下", emoji: "😤", color: "from-red-500 to-pink-500" },
    { value: "guide" as const, label: "写个避坑", emoji: "🛡️", color: "from-amber-500 to-orange-500" },
    { value: "question" as const, label: "提个问题", emoji: "❓", color: "from-blue-500 to-cyan-500" },
  ];

  const availableTags = ["被HR气到了", "面试很离谱", "已读不回", "薪资不符", "已经麻了", "工作环境", "加班文化"];

  const resetForm = () => {
    setPostType(defaultType ?? "rant");
    setTitle("");
    setContent("");
    setCompany("");
    setSelectedTags([]);
    setSubmitError("");
    setIsAnonymous(anonymousPreference);
  };

  const handleSubmit = async () => {
    const result = await addPost({
      type: postType,
      title,
      content,
      isAnonymous,
      tags: selectedTags,
      company: postType === "guide" ? company : undefined,
    });

    if (result.success) {
      resetForm();
      onClose();
    } else {
      setSubmitError(result.error ?? "发布失败");
    }
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag].slice(0, 5)));
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
      onClick={onClose}>
      <div
        className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[90vh] flex flex-col animate-slide-up shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-5 border-b border-gray-100">
          <div>
            <h2>发布内容</h2>
            <p className="text-sm text-gray-500 mt-0.5">说出你的真实经历</p>
          </div>
          <button
            aria-label="关闭"
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-gray-100 active:bg-gray-200 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <div className="mb-6">
            <h3 className="mb-3 text-gray-700">你想发什么？</h3>
            <div className="grid grid-cols-3 gap-3">
              {postTypes.map((type) => (
                <button
                  key={type.value}
                  onClick={() => setPostType(type.value)}
                  className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border-2 transition-all ${
                    postType === type.value
                      ? `border-transparent bg-gradient-to-br ${type.color} text-white shadow-lg scale-105`
                      : "border-gray-200 hover:border-gray-300 hover:bg-gray-50"
                  }`}>
                  <span className="text-2xl">{type.emoji}</span>
                  <span className="text-sm">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="mb-5">
            <label className="block mb-2 text-sm text-gray-700">
              标题{" "}
              <span className="text-gray-400">
                ({title.length}/{LIMITS.titleMax})
              </span>
            </label>
            <input
              type="text"
              value={title}
              maxLength={LIMITS.titleMax}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="一句话说清你有多无语"
              className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <div className="mb-5">
            <label className="block mb-2 text-sm text-gray-700">
              内容{" "}
              <span className="text-gray-400">
                ({content.length}/{LIMITS.contentMax})
              </span>
            </label>
            <textarea
              value={content}
              maxLength={LIMITS.contentMax}
              onChange={(e) => setContent(e.target.value)}
              placeholder="把经历写下来&#10;说给懂你的人听"
              rows={6}
              className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
            />
          </div>

          {postType === "guide" && (
            <div className="mb-5">
              <label className="block mb-2 text-sm text-gray-700">企业名称（可选）</label>
              <input
                type="text"
                value={company}
                maxLength={50}
                onChange={(e) => setCompany(e.target.value)}
                placeholder="填写相关公司，帮助更多人避雷"
                className="w-full px-4 py-3.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
          )}

          <div className="mb-5">
            <label className="block mb-2 text-sm text-gray-700">
              {postType === "rant" && "选几个相关话题，方便更多人看到"}
              {postType === "guide" && "选择相关标签，帮助更多人避雷"}
              {postType === "question" && "选好分类，更容易被回答"}
            </label>
            <div className="flex flex-wrap gap-2">
              {availableTags.map((tag) => (
                <button
                  key={tag}
                  onClick={() => toggleTag(tag)}
                  className={`px-4 py-2 rounded-full text-sm transition-all ${
                    selectedTags.includes(tag)
                      ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white shadow-md scale-105"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}>
                  #{tag}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <label className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl cursor-pointer border border-blue-100">
              <div>
                <div className="mb-1 text-gray-900">匿名发布</div>
                <p className="text-sm text-gray-600">开启匿名后，他人无法看到你的个人信息</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={isAnonymous}
                onClick={() => setIsAnonymous(!isAnonymous)}
                className={`relative w-14 h-7 rounded-full transition-colors ${isAnonymous ? "bg-gradient-to-r from-blue-500 to-purple-500" : "bg-gray-300"}`}>
                <span
                  className={`absolute top-1 w-5 h-5 bg-white rounded-full shadow-md transition-transform ${
                    isAnonymous ? "translate-x-1" : "translate-x-[-24px]"
                  }`}
                />
              </button>
            </label>
          </div>

          <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 mb-4">
            <p className="text-sm text-amber-800 leading-relaxed">
              请基于真实经历分享
              <br />
              避免泄露个人隐私
            </p>
          </div>

          {submitError && <p className="text-sm text-red-500 mb-4">{submitError}</p>}
        </div>

        <div className="p-5 border-t border-gray-100 bg-gray-50">
          <button
            onClick={handleSubmit}
            disabled={!title.trim() || !content.trim()}
            className={`w-full py-4 rounded-xl transition-all ${
              title.trim() && content.trim()
                ? "bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 active:scale-[0.98] text-white shadow-lg"
                : "bg-gray-200 text-gray-400 cursor-not-allowed"
            }`}>
            {title.trim() && content.trim() ? "发出去了 🚀" : "写点内容再发吧"}
          </button>
        </div>
      </div>
    </div>
  );
}
