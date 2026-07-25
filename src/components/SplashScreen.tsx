import React, { useEffect, useState } from 'react';
import { Sparkles, Film, Wand2, Star, Play, Zap } from 'lucide-react';
import { Language } from '../types';

interface SplashScreenProps {
  currentLang: Language;
  onFinish: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ currentLang, onFinish }) => {
  const isAr = currentLang === 'ar';
  const [progress, setProgress] = useState(0);
  const [isFadingOut, setIsFadingOut] = useState(false);

  useEffect(() => {
    // Animate progress bar over 2.7s, then fade out during remaining 0.3s
    const startTime = Date.now();
    const duration = 2800; // 2.8 seconds

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      if (pct >= 100) {
        clearInterval(interval);
        setIsFadingOut(true);
        setTimeout(() => {
          onFinish();
        }, 300);
      }
    }, 40);

    return () => clearInterval(interval);
  }, [onFinish]);

  const handleSkip = () => {
    setIsFadingOut(true);
    setTimeout(() => {
      onFinish();
    }, 200);
  };

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between bg-slate-950 p-6 text-white overflow-hidden transition-opacity duration-300 ${
        isFadingOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Background Glows & Stars Effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-purple-600/20 rounded-full blur-[120px] pointer-events-none animate-pulse" />
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] bg-amber-500/15 rounded-full blur-[90px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-pink-500/15 rounded-full blur-[100px] pointer-events-none" />

      {/* Floating Sparkle Particles */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <Star className="absolute top-12 left-10 w-4 h-4 text-amber-300/40 animate-bounce" />
        <Sparkles className="absolute top-24 right-16 w-6 h-6 text-purple-400/50 animate-pulse" />
        <Star className="absolute bottom-20 left-16 w-5 h-5 text-pink-400/40 animate-pulse" />
        <Sparkles className="absolute bottom-32 right-12 w-4 h-4 text-amber-300/50 animate-bounce" />
      </div>

      {/* Top Header Label */}
      <div className="pt-6 relative z-10 flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-purple-300/80">
        <Zap className="w-4 h-4 text-amber-400 animate-pulse" />
        <span>v2.5 Pro Studio Engine</span>
      </div>

      {/* Center Animated Logo & Branding */}
      <div className="relative z-10 flex flex-col items-center text-center space-y-6 max-w-md my-auto">
        {/* Animated Icon Ring */}
        <div className="relative flex items-center justify-center">
          {/* Pulsing Outer Gradient Ring */}
          <div className="absolute inset-0 w-32 h-32 rounded-3xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 blur-md opacity-70 animate-spin" style={{ animationDuration: '8s' }} />
          
          <div className="relative w-28 h-28 rounded-3xl bg-slate-900/90 border-2 border-purple-500/50 p-5 flex items-center justify-center shadow-2xl shadow-purple-950/80 backdrop-blur-xl">
            <div className="relative flex items-center justify-center">
              <Wand2 className="w-12 h-12 text-amber-300 drop-shadow-[0_0_15px_rgba(251,191,36,0.8)] animate-pulse" />
              <Film className="w-6 h-6 text-pink-400 absolute -bottom-1 -right-1 drop-shadow-md" />
              <Sparkles className="w-5 h-5 text-purple-300 absolute -top-2 -left-2 animate-spin" style={{ animationDuration: '4s' }} />
            </div>
          </div>
        </div>

        {/* Title & Tagline */}
        <div className="space-y-2">
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-pink-300 to-purple-300 drop-shadow-md">
            AI Kids Studio
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 font-medium px-4 leading-relaxed">
            {isAr
              ? 'صانع القصص والفيديوهات المتحركة للأطفال بالذكاء الاصطناعي'
              : 'Creating Animated Magic Stories & 1080p Videos with AI'}
          </p>
        </div>

        {/* Progress Bar & Percentage */}
        <div className="w-64 space-y-2 pt-2">
          <div className="w-full h-2.5 bg-slate-900 rounded-full border border-slate-800 p-0.5 overflow-hidden shadow-inner">
            <div
              className="h-full bg-gradient-to-r from-purple-600 via-pink-500 to-amber-400 rounded-full transition-all duration-75 ease-out shadow-lg shadow-purple-500/50"
              style={{ width: `${progress}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono font-bold">
            <span className="flex items-center gap-1 text-purple-300">
              <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
              {isAr ? 'جاري التحميل...' : 'Initializing Studio...'}
            </span>
            <span>{progress}%</span>
          </div>
        </div>
      </div>

      {/* Bottom Skip Button & Copyright */}
      <div className="pb-6 relative z-10 w-full flex items-center justify-between text-xs text-slate-500">
        <span>© 2026 AI Kids Studio</span>

        <button
          onClick={handleSkip}
          className="px-4 py-2 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 text-slate-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
        >
          <span>{isAr ? 'تخطي' : 'Skip'}</span>
          <Play className="w-3 h-3 fill-current" />
        </button>
      </div>
    </div>
  );
};
