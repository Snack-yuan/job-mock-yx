import { Home, MessageSquare, ShieldAlert, User } from 'lucide-react';

interface BottomNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function BottomNav({ activeTab, onTabChange }: BottomNavProps) {
  const tabs = [
    { id: 'home', label: '首页', icon: Home },
    { id: 'rant', label: '吐槽', icon: MessageSquare },
    { id: 'guide', label: '避坑', icon: ShieldAlert },
    { id: 'profile', label: '我的', icon: User },
  ];

  return (
    <div className="sticky bottom-0 bg-white/95 backdrop-blur-lg border-t border-gray-200 safe-area-bottom z-50 shadow-2xl">
      <div className="min-w-[320px] mx-auto">
        <div className="flex items-center justify-around h-16">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            
            return (
              <button
                key={tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`flex flex-col items-center justify-center gap-1 flex-1 h-full transition-all relative ${
                  isActive ? 'text-blue-600' : 'text-gray-500'
                }`}
              >
                {isActive && (
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full" />
                )}
                <Icon className={`transition-all ${isActive ? 'w-6 h-6 scale-110' : 'w-6 h-6'}`} />
                <span className={`text-xs transition-all ${isActive ? 'font-medium' : ''}`}>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}