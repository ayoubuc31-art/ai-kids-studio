import React from 'react';
import {
  Wand2,
  Image as ImageIcon,
  Film,
  Volume2,
  FolderKanban,
  Download,
  Crown,
  Settings,
  Sparkles,
  Play,
  ArrowRight
} from 'lucide-react';
import { PageView, Language } from '../types';

interface StudioDashboardCardsProps {
  currentLang: Language;
  onNavigate: (view: PageView) => void;
  onOpenVideoModal?: () => void;
  onOpenAuth?: () => void;
  onFocusTopicForm?: () => void;
}

export const StudioDashboardCards: React.FC<StudioDashboardCardsProps> = ({
  currentLang,
  onNavigate,
  onOpenVideoModal,
  onOpenAuth,
  onFocusTopicForm,
}) => {
  const isAr = currentLang === 'ar';

  const cards = [
    {
      id: 'story',
      title: isAr ? 'مولد القصص بالذكاء الاصطناعي' : 'AI Story Generator',
      subtitle: isAr ? 'قصص غير محدودة (1-30 مشهد)' : 'Unlimited (1–30 Scenes)',
      badge: isAr ? 'شخصيات متناسقة' : 'Character Consistency',
      icon: <Wand2 className="w-6 h-6 text-amber-300" />,
      gradient: 'from-purple-600/30 via-purple-900/20 to-slate-900',
      borderColor: 'border-purple-500/40 hover:border-purple-400',
      action: () => {
        if (onFocusTopicForm) onFocusTopicForm();
      },
      actionText: isAr ? 'إنشاء قصة' : 'Create Story',
    },
    {
      id: 'image',
      title: isAr ? 'مولد الصور بيكسار وجيبلي' : 'AI Image Generator',
      subtitle: isAr ? 'صورة لكل مشهد بصيغة 9:16 Shorts' : '1 Image per scene (9:16 Shorts)',
      badge: 'Pixar, Disney, Ghibli',
      icon: <ImageIcon className="w-6 h-6 text-pink-400" />,
      gradient: 'from-pink-600/30 via-purple-900/20 to-slate-900',
      borderColor: 'border-pink-500/40 hover:border-pink-400',
      action: () => {
        if (onFocusTopicForm) onFocusTopicForm();
      },
      actionText: isAr ? 'توليد صور' : 'Generate Images',
    },
    {
      id: 'video',
      title: isAr ? 'صانع الفيديوهات المتحركة' : 'AI Video Generator',
      subtitle: isAr ? 'تحويل الصور إلى فيديو كامل بالزوم والمؤثرات' : 'Pan, Zoom, Transitions, Music & SFX',
      badge: isAr ? 'ترجمة تلقائية' : 'Auto Subtitles',
      icon: <Film className="w-6 h-6 text-indigo-400" />,
      gradient: 'from-indigo-600/30 via-purple-900/20 to-slate-900',
      borderColor: 'border-indigo-500/40 hover:border-indigo-400',
      action: () => {
        if (onOpenVideoModal) onOpenVideoModal();
      },
      actionText: isAr ? 'إنشاء فيديو' : 'Create Video',
    },
    {
      id: 'voice',
      title: isAr ? 'مولد الأصوات الذكي' : 'AI Voice Generator',
      subtitle: isAr ? 'أصوات أطفال ورجال ونساء بالعربية والإنجليزي' : 'Child, Male, Female (AR, EN, FR, ES)',
      badge: isAr ? 'مزامنة دقيقة' : 'Auto Voice Sync',
      icon: <Volume2 className="w-6 h-6 text-emerald-400" />,
      gradient: 'from-emerald-600/30 via-slate-900 to-slate-900',
      borderColor: 'border-emerald-500/40 hover:border-emerald-400',
      action: () => {
        if (onOpenVideoModal) onOpenVideoModal();
      },
      actionText: isAr ? 'إعداد الصوت' : 'Customize Voice',
    },
    {
      id: 'projects',
      title: isAr ? 'مشاريعي المحفوظة' : 'My Projects',
      subtitle: isAr ? 'إدارة القصص، التكرار، والتصدير' : 'Save, duplicate, import & export',
      badge: 'JSON, PDF, DOCX',
      icon: <FolderKanban className="w-6 h-6 text-cyan-400" />,
      gradient: 'from-cyan-600/30 via-slate-900 to-slate-900',
      borderColor: 'border-cyan-500/40 hover:border-cyan-400',
      action: () => onNavigate('projects'),
      actionText: isAr ? 'فتح المشاريع' : 'Open Projects',
    },
    {
      id: 'export',
      title: isAr ? 'تصدير الفيديو MP4' : 'Export Video',
      subtitle: isAr ? 'تصدير عالي الدقة 1080×1920 لليوتيوب' : 'Export MP4 1080x1920 Full HD',
      badge: '1080x1920 MP4',
      icon: <Download className="w-6 h-6 text-amber-400" />,
      gradient: 'from-amber-600/30 via-slate-900 to-slate-900',
      borderColor: 'border-amber-500/40 hover:border-amber-400',
      action: () => {
        if (onOpenVideoModal) onOpenVideoModal();
      },
      actionText: isAr ? 'تصدير MP4' : 'Export MP4',
    },
    {
      id: 'subscription',
      title: isAr ? 'الحساب والاشتراك' : 'Account & Subscription',
      subtitle: isAr ? 'ترقية الخطة وإدارة اشتراك Google Play' : 'Free, Pro & Premium Google Play Billing',
      badge: isAr ? 'الاشتراكات' : 'Plans & Billing',
      icon: <Crown className="w-6 h-6 text-yellow-300" />,
      gradient: 'from-yellow-600/30 via-slate-900 to-slate-900',
      borderColor: 'border-yellow-500/40 hover:border-yellow-400',
      action: () => onNavigate('pricing'),
      actionText: isAr ? 'الترقية الآن' : 'Upgrade Plan',
    },
    {
      id: 'settings',
      title: isAr ? 'إعدادات النظام والـ API' : 'Studio Settings',
      subtitle: isAr ? 'مفاتيح Gemini, OpenAI & Firebase' : 'Manage Gemini, OpenAI & Firebase Keys',
      badge: 'API Keys',
      icon: <Settings className="w-6 h-6 text-purple-400" />,
      gradient: 'from-purple-600/30 via-slate-900 to-slate-900',
      borderColor: 'border-purple-500/40 hover:border-purple-400',
      action: () => onNavigate('settings'),
      actionText: isAr ? 'الضبط' : 'Open Settings',
    },
  ];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg sm:text-xl font-extrabold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-400 animate-pulse" />
          <span>{isAr ? 'لوحة تحكم استوديو الذكاء الاصطناعي' : 'AI Video Studio Dashboard'}</span>
        </h2>
        <span className="text-xs bg-purple-950/80 text-purple-300 border border-purple-500/30 px-3 py-1 rounded-full font-semibold">
          v2.5 Pro Studio
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {cards.map((card) => (
          <div
            key={card.id}
            onClick={card.action}
            className={`group relative bg-slate-900/90 bg-gradient-to-br ${card.gradient} border ${card.borderColor} rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl cursor-pointer flex flex-col justify-between overflow-hidden`}
          >
            <div className="space-y-3 relative z-10">
              <div className="flex items-center justify-between">
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 group-hover:scale-110 transition-transform shadow-inner">
                  {card.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 bg-purple-950/60 border border-purple-500/30 px-2 py-0.5 rounded-full">
                  {card.badge}
                </span>
              </div>

              <div>
                <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                  {card.subtitle}
                </p>
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between text-xs font-bold text-purple-300 group-hover:text-amber-300 transition-colors relative z-10">
              <span>{card.actionText}</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
