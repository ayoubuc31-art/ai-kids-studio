import React, { useState } from 'react';
import { X, ExternalLink, Zap, Sparkles, ShieldAlert } from 'lucide-react';
import { Language, User } from '../types';

interface AdMobBannerProps {
  currentUser: User | null;
  currentLang: Language;
  onNavigateToPricing: () => void;
}

export const AdMobBanner: React.FC<AdMobBannerProps> = ({
  currentUser,
  currentLang,
  onNavigateToPricing,
}) => {
  const [isDismissed, setIsDismissed] = useState(false);
  const isAr = currentLang === 'ar';

  // Only show for free plan users or non-logged in users
  if (currentUser && currentUser.plan !== 'free') {
    return null;
  }

  if (isDismissed) {
    return null;
  }

  return (
    <div className="w-full bg-slate-900/90 border-t border-purple-500/20 backdrop-blur-md px-4 py-2.5 shadow-xl relative z-20 transition-all">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        {/* AdMob Indicator & Content */}
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-bold uppercase tracking-wider text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded">
            Ad
          </span>
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-purple-400 shrink-0 animate-pulse" />
            <p className="text-xs text-slate-200 font-medium">
              {isAr
                ? 'هل تريد إنشاء فيديوهات بدون إعلانات وبسرعة أسرع؟ ترقى إلى Pro الآن!'
                : 'Enjoy ad-free story generation & faster renders! Upgrade to Pro today.'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={onNavigateToPricing}
            className="px-3 py-1 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs flex items-center gap-1 shadow-sm transition-all active:scale-95"
          >
            <Zap className="w-3 h-3 text-amber-300" />
            <span>{isAr ? 'إزالة الإعلانات' : 'Remove Ads'}</span>
          </button>

          <button
            onClick={() => setIsDismissed(true)}
            className="p-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-slate-200 transition-all"
            title={isAr ? 'إغلاق الإعلان' : 'Dismiss Ad'}
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
