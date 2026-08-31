import { ThumbsUp, Bookmark, Share2, Building2, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { Company } from '../types';

interface CompanyCardProps {
  company: Company;
}

export function CompanyCard({ company }: CompanyCardProps) {
  const { usefulCompanyIds, savedCompanyIds, toggleCompanyUseful, toggleCompanySaved } = useApp();
  const isUseful = usefulCompanyIds.has(company.id);
  const isSaved = savedCompanyIds.has(company.id);

  const getRiskBadge = (level: string | undefined) => {
    switch (level) {
      case 'safe':
        return { label: '✅ 可以冲', color: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white' };
      case 'warning':
        return { label: '⚠️ 有点坑', color: 'bg-gradient-to-r from-yellow-500 to-amber-500 text-white' };
      case 'danger':
        return { label: '🚩 慎重考虑', color: 'bg-gradient-to-r from-red-500 to-rose-500 text-white' };
      default:
        return { label: '❓ 待评估', color: 'bg-gradient-to-r from-gray-500 to-gray-600 text-white' };
    }
  };

  const badge = getRiskBadge(company.riskLevel);
  const usefulCount = company.useful;

  const handleShare = async () => {
    const text = `${company.name} - ${company.warning}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: company.name, text });
      } catch {
        // 用户取消
      }
    } else {
      await navigator.clipboard.writeText(text);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4 hover:shadow-xl hover:border-purple-200 transition-all duration-300 group">
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
              <Building2 className="w-5 h-5 text-white" />
            </div>
            <h3 className="group-hover:text-blue-600 transition-colors">{company.name}</h3>
          </div>
          <div className="flex items-center gap-3 text-sm text-gray-500 ml-12">
            <div className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              <span>{company.location}</span>
            </div>
            <span className="text-gray-300">·</span>
            <span>{company.industry}</span>
          </div>
        </div>
        <span className={`text-xs px-3 py-2 rounded-full ${badge.color} whitespace-nowrap shadow-md`}>
          {badge.label}
        </span>
      </div>

      <div className="space-y-4 mb-5">
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-4 border border-blue-100">
          <h4 className="text-sm text-blue-700 mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
            面试流程
          </h4>
          <p className="text-sm text-gray-700 leading-relaxed">{company.interviewProcess}</p>
        </div>

        <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl p-4 border border-purple-100">
          <h4 className="text-sm text-purple-700 mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-purple-500 rounded-full"></span>
            薪资情况
          </h4>
          <p className="text-sm text-gray-700 leading-relaxed">{company.salary}</p>
        </div>

        <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border border-green-100">
          <h4 className="text-sm text-green-700 mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
            工作氛围
          </h4>
          <p className="text-sm text-gray-700 leading-relaxed">{company.atmosphere}</p>
        </div>

        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-200 rounded-xl p-4">
          <h4 className="text-sm text-amber-800 mb-2 flex items-center gap-1.5">
            <span>⚠️</span>
            避坑提醒
          </h4>
          <p className="text-sm text-amber-800 leading-relaxed">{company.warning}</p>
        </div>
      </div>

      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-4">
          <button
            onClick={() => toggleCompanyUseful(company.id)}
            className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg transition-all ${
              isUseful
                ? 'text-red-500 bg-red-50'
                : 'text-gray-600 hover:text-red-500 hover:bg-red-50'
            }`}
          >
            <ThumbsUp className="w-4 h-4" />
            <span>
              有用 <span className="tabular-nums">{usefulCount}</span>
            </span>
          </button>
          <button
            onClick={() => toggleCompanySaved(company.id)}
            className={`flex items-center gap-1.5 text-sm px-3 py-2 rounded-lg transition-all ${
              isSaved
                ? 'text-amber-600 bg-amber-50'
                : 'text-gray-600 hover:text-amber-600 hover:bg-amber-50'
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? '已收藏' : '收藏避雷'}</span>
          </button>
        </div>
        <button
          aria-label="分享"
          onClick={handleShare}
          className="text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 p-2 rounded-lg transition-all"
        >
          <Share2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
