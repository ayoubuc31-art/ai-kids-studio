import React, { useState, useEffect } from 'react';
import { CachedImage } from './CachedImage';
import {
  Wand2,
  Image as ImageIcon,
  Film,
  Volume2,
  FolderOpen,
  Download,
  Crown,
  Settings,
  Bell,
  User as UserIcon,
  Sparkles,
  Search,
  ArrowRight,
  CheckCircle2,
  Zap,
  Play,
  Home,
  Sliders,
  PlusCircle,
  X,
  ExternalLink,
  ShieldAlert,
  Star,
  Check,
  Plus,
  Clock,
  Layers,
  ChevronRight,
  ChevronLeft,
  Flame,
  Activity,
  Compass,
  Video
} from 'lucide-react';
import { PageView, Language, User, StoryProject, ArtStyle } from '../types';

interface HomeDashboardProps {
  currentLang: Language;
  currentUser: User | null;
  savedStoriesCount: number;
  savedStories?: StoryProject[];
  onNavigate: (view: PageView) => void;
  onOpenAuth: () => void;
  onOpenVideoModal?: () => void;
  onGenerateQuickStory?: (prompt: string, style?: ArtStyle) => void;
  onSelectStory?: (story: StoryProject) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

const QUICK_PROMPTS = [
  { ar: 'مغامرة الفضاء والأرنب الذكي 🐰🚀', en: 'Space Rabbit & The Magical Star 🐰🚀' },
  { ar: 'الدب الشجاع وغابة الأحلام 🐻🌲', en: 'The Brave Bear in Dream Forest 🐻🌲' },
  { ar: 'القط القبطان والجزيرة المفقودة 🐱⛵', en: 'Captain Cat & The Hidden Treasure 🐱⛵' },
  { ar: 'التنين الصغير والقلعة السحرية 🐉🏰', en: 'Little Dragon & The Castle of Wonders 🐉🏰' },
];

interface StoryTemplate {
  id: string;
  title: { ar: string; en: string };
  desc: { ar: string; en: string };
  prompt: string;
  style: ArtStyle;
  styleTag: string;
  coverImg: string;
  color: string;
}

const STORY_TEMPLATES: StoryTemplate[] = [
  {
    id: 'space_rabbit',
    title: { ar: 'أرنب الفضاء والنجمة المفقودة', en: 'Space Rabbit & Lost Star' },
    desc: { ar: 'مغامرة خيالية ثلاثية الأبعاد في أرجاء المجرة', en: 'A 3D Pixar space adventure across galaxies' },
    prompt: 'A cute brave rabbit astronaut exploring a glowing colorful neon planet, discovering a friendly lost star.',
    style: '3d_pixar',
    styleTag: 'Pixar 3D',
    coverImg: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80',
    color: 'from-purple-600 to-indigo-900',
  },
  {
    id: 'magic_forest',
    title: { ar: 'حارس الغابة السحرية', en: 'Guardian of Enchanted Forest' },
    desc: { ar: 'قصة دافئة عن الصداقة وحماية البيئة', en: 'A heartwarming story about protecting nature' },
    prompt: 'A tiny friendly dragon taking care of glowing magic flowers in a sunlit fairytale forest.',
    style: 'disney_magical',
    styleTag: 'Disney Magic',
    coverImg: 'https://images.unsplash.com/photo-1511497584788-8767614657f6?w=600&auto=format&fit=crop&q=80',
    color: 'from-emerald-600 to-teal-950',
  },
  {
    id: 'cyber_cat',
    title: { ar: 'القط المخترع والآلة الذكية', en: 'Inventor Cat & The Robot' },
    desc: { ar: 'تعليم الأطفال أساسيات الابتكار والعلوم', en: 'Teaching kids creativity and science with fun' },
    prompt: 'A clever ginger cat with magnifying goggles inventing a friendly helper robot in a colorful lab.',
    style: 'studio_ghibli',
    styleTag: 'Studio Ghibli',
    coverImg: 'https://images.unsplash.com/photo-1563089145-599997674d42?w=600&auto=format&fit=crop&q=80',
    color: 'from-amber-500 to-orange-950',
  },
  {
    id: 'underwater_kingdom',
    title: { ar: 'مملكة المحيط العجيبة', en: 'The Wonder Ocean Kingdom' },
    desc: { ar: 'رحلة استكشافية بين الشعاب المرجانية', en: 'An underwater coral reef exploration' },
    prompt: 'A friendly playful dolphin wearing a golden crown leading sea creature friends on a quest.',
    style: 'watercolor',
    styleTag: 'Watercolor Art',
    coverImg: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&auto=format&fit=crop&q=80',
    color: 'from-cyan-600 to-blue-950',
  },
];

interface NotificationItem {
  id: string;
  title: { ar: string; en: string };
  desc: { ar: string; en: string };
  time: string;
  read: boolean;
  type: 'video' | 'system' | 'billing';
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  currentLang,
  currentUser,
  savedStoriesCount,
  savedStories = [],
  onNavigate,
  onOpenAuth,
  onOpenVideoModal,
  onGenerateQuickStory,
  onSelectStory,
  showToast,
}) => {
  const isAr = currentLang === 'ar';
  const [searchPrompt, setSearchPrompt] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [isFabOpen, setIsFabOpen] = useState(false);
  const [isLoadingSkeleton, setIsLoadingSkeleton] = useState(true);

  // Haptic feedback simulator
  const triggerHaptic = () => {
    if (typeof window !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(15);
      } catch (e) {
        // Ignore
      }
    }
  };

  // Simulate ultra-smooth initial loading skeleton
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoadingSkeleton(false);
    }, 250);
    return () => clearTimeout(timer);
  }, []);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: '1',
      title: { ar: 'جاهزية التصدير 1080p', en: '1080p Export Ready' },
      desc: { ar: 'تم تحديث محرك تصدير الفيديو بأبعاد 9:16 Shorts لليوتيوب', en: 'Updated MP4 export renderer for YouTube Shorts 9:16' },
      time: '2m ago',
      read: false,
      type: 'video',
    },
    {
      id: '2',
      title: { ar: 'مُكتمِل الربط مع Gemini AI', en: 'Gemini AI Active' },
      desc: { ar: 'تم ربط نموذج Gemini 2.5 لتوليد القصص والحوارات بأعلى سرعة', en: 'Gemini 2.5 engine connected for fast dialogue generation' },
      time: '1h ago',
      read: false,
      type: 'system',
    },
    {
      id: '3',
      title: { ar: 'مرحباً بك في الاستوديو', en: 'Welcome to AI Studio' },
      desc: { ar: 'احصل على اشتراك Pro لفتح جميع الميزات وبدون علامة مائية', en: 'Upgrade to Pro for unlimited HD exports and no watermarks' },
      time: '1d ago',
      read: true,
      type: 'billing',
    },
  ]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const handleMarkAllRead = () => {
    triggerHaptic();
    setNotifications(notifications.map((n) => ({ ...n, read: true })));
    showToast(isAr ? 'تم تحديد جميع الإشعارات كمقروءة' : 'All notifications marked as read', 'info');
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    triggerHaptic();
    if (!searchPrompt.trim()) return;
    if (onGenerateQuickStory) {
      onGenerateQuickStory(searchPrompt.trim());
    } else {
      onNavigate('studio');
    }
  };

  const handleUseTemplate = (template: StoryTemplate) => {
    triggerHaptic();
    showToast(
      isAr ? `جاري تجهيز القالب: ${template.title.ar}` : `Applying template: ${template.title.en}`,
      'info'
    );
    if (onGenerateQuickStory) {
      onGenerateQuickStory(template.prompt, template.style);
    } else {
      onNavigate('studio');
    }
  };

  const userName = currentUser ? currentUser.name : isAr ? 'مُنشئ المحتوى' : 'Creator';
  const userPlan = currentUser ? currentUser.plan : 'free';

  // Stats calculation
  const totalImagesGenerated = savedStories.reduce((acc, s) => acc + (s.scenes?.length || 0), 0) || savedStoriesCount * 8 || 12;
  const totalVideosExported = savedStoriesCount > 0 ? savedStoriesCount : 3;
  const creditsRemaining = userPlan === 'premium' ? '∞' : userPlan === 'pro' ? '500' : '15 / 15';

  // 8 Material 3 Rounded Feature Cards
  const cards = [
    {
      id: 'story_gen',
      title: isAr ? 'مولد القصص الذكي' : 'AI Story Generator',
      subtitle: isAr ? 'إنشاء قصص كاملة 1–30 مشهد مع حوارات متناسقة' : 'Generate 1–30 scenes with character dialogue',
      badge: isAr ? 'القصص' : '1–30 Scenes',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      icon: <Wand2 className="w-6 h-6 text-amber-300" />,
      gradient: 'from-purple-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-purple-500/30 hover:border-purple-400',
      action: () => {
        triggerHaptic();
        onNavigate('studio');
      },
      btnText: isAr ? 'إنشاء قصة' : 'Create Story',
    },
    {
      id: 'image_gen',
      title: isAr ? 'مولد صور بيكسار 3D' : 'AI Image Generator',
      subtitle: isAr ? 'صور عالية الدقة 9:16 بأنماط بيكسار، ديزني وأنمي' : 'Pixar 3D & Disney 9:16 Shorts illustrations',
      badge: 'Pixar 3D & Ghibli',
      badgeColor: 'bg-pink-500/20 text-pink-300 border-pink-500/30',
      icon: <ImageIcon className="w-6 h-6 text-pink-400" />,
      gradient: 'from-pink-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-pink-500/30 hover:border-pink-400',
      action: () => {
        triggerHaptic();
        onNavigate('studio');
      },
      btnText: isAr ? 'توليد صور' : 'Generate Images',
    },
    {
      id: 'video_gen',
      title: isAr ? 'صانع الفيديوهات المتحركة' : 'AI Video Generator',
      subtitle: isAr ? 'مؤثرات الحركة الكاميرا، الانتقالات والترجمة التلقائية' : 'Pan & Zoom camera effects, music & auto subtitles',
      badge: isAr ? 'فيديو شورتس' : 'Shorts 1080p',
      badgeColor: 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30',
      icon: <Film className="w-6 h-6 text-indigo-400" />,
      gradient: 'from-indigo-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-indigo-500/30 hover:border-indigo-400',
      action: () => {
        triggerHaptic();
        if (onOpenVideoModal) onOpenVideoModal();
        else onNavigate('studio');
      },
      btnText: isAr ? 'عرض الفيديو' : 'Preview Video',
    },
    {
      id: 'voice_gen',
      title: isAr ? 'مولد الأصوات الذكي' : 'AI Voice Generator',
      subtitle: isAr ? 'تعليق صوتي للأطفال والكبار بالعربية والإنجليزي' : 'Natural child & narrator voiceovers in AR & EN',
      badge: isAr ? 'تعليق صوتي' : 'Natural Voices',
      badgeColor: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
      icon: <Volume2 className="w-6 h-6 text-emerald-400" />,
      gradient: 'from-emerald-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-emerald-500/30 hover:border-emerald-400',
      action: () => {
        triggerHaptic();
        onNavigate('studio');
      },
      btnText: isAr ? 'إعداد الصوت' : 'Customize Voice',
    },
    {
      id: 'projects',
      title: isAr ? 'مشاريعي المحفوظة' : 'My Projects',
      subtitle: isAr ? 'مكتبة قصصك، التعديل والتصدير لصيغ PDF و DOCX' : 'Manage saved stories, export to PDF, DOCX & JSON',
      badge: `${savedStoriesCount} ${isAr ? 'قصة' : 'Projects'}`,
      badgeColor: 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30',
      icon: <FolderOpen className="w-6 h-6 text-cyan-400" />,
      gradient: 'from-cyan-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-cyan-500/30 hover:border-cyan-400',
      action: () => {
        triggerHaptic();
        onNavigate('projects');
      },
      btnText: isAr ? 'فتح المشاريع' : 'Open Projects',
    },
    {
      id: 'export_video',
      title: isAr ? 'تصدير الفيديو MP4' : 'Export Video MP4',
      subtitle: isAr ? 'تصدير 720p & 1080p بدون علامة مائية جاهز لليوتيوب' : 'Export MP4 HD & Full HD 1080p for YouTube Shorts',
      badge: '1080x1920 MP4',
      badgeColor: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
      icon: <Download className="w-6 h-6 text-amber-400" />,
      gradient: 'from-amber-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-amber-500/30 hover:border-amber-400',
      action: () => {
        triggerHaptic();
        onNavigate('export');
      },
      btnText: isAr ? 'صفحة التصدير' : 'Export Page',
    },
    {
      id: 'account_billing',
      title: isAr ? 'الحساب والاشتراك' : 'Account & Subscription',
      subtitle: isAr ? 'ترقية خطتك (Free, Pro, Premium) وفتح الميزات' : 'Upgrade to Pro or Premium for unlimited generation',
      badge: userPlan.toUpperCase(),
      badgeColor:
        userPlan === 'premium'
          ? 'bg-amber-400 text-slate-950 font-black'
          : userPlan === 'pro'
          ? 'bg-purple-500 text-white font-bold'
          : 'bg-slate-800 text-slate-300',
      icon: <Crown className="w-6 h-6 text-yellow-300" />,
      gradient: 'from-yellow-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-yellow-500/30 hover:border-yellow-400',
      action: () => {
        triggerHaptic();
        onNavigate('pricing');
      },
      btnText: isAr ? 'إدارة الاشتراك' : 'Upgrade Plan',
    },
    {
      id: 'settings_api',
      title: isAr ? 'إعدادات النظام والـ API' : 'Studio Settings',
      subtitle: isAr ? 'الوضع الليلي، اللغة، ومفاتيح Gemini & Firebase' : 'Configure Dark Mode, language, Gemini & Firebase keys',
      badge: 'API Keys',
      badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
      icon: <Settings className="w-6 h-6 text-purple-400" />,
      gradient: 'from-purple-900/60 via-slate-900 to-slate-950',
      borderColor: 'border-purple-500/30 hover:border-purple-400',
      action: () => {
        triggerHaptic();
        onNavigate('settings');
      },
      btnText: isAr ? 'فتح الإعدادات' : 'Open Settings',
    },
  ];

  if (isLoadingSkeleton) {
    return (
      <div className="space-y-6 pb-24 max-w-5xl mx-auto text-slate-100 animate-pulse">
        {/* Header Skeleton */}
        <div className="h-20 bg-slate-900/80 border border-slate-800 rounded-3xl" />
        {/* Banner Skeleton */}
        <div className="h-64 bg-slate-900/80 border border-slate-800 rounded-3xl" />
        {/* Stats Skeleton */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-24 bg-slate-900/80 border border-slate-800 rounded-2xl" />
          ))}
        </div>
        {/* Cards Skeleton */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
            <div key={i} className="h-44 bg-slate-900/80 border border-slate-800 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7 pb-28 animate-fade-in text-slate-100 max-w-5xl mx-auto scroll-smooth">
      {/* TOP APP BAR (Material 3 Header) */}
      <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-4 rounded-3xl shadow-xl backdrop-blur-xl relative z-20">
        {/* Profile Avatar & User Info */}
        <div
          onClick={() => {
            triggerHaptic();
            onOpenAuth();
          }}
          className="flex items-center gap-3 cursor-pointer group hover:opacity-90 transition-opacity"
        >
          <div className="relative">
            <img
              src={
                currentUser?.avatarUrl ||
                `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser?.email || 'studio_user'}`
              }
              alt={userName}
              loading="lazy"
              className="w-11 h-11 rounded-2xl bg-slate-950 border-2 border-purple-500/50 object-cover shadow-md group-hover:border-purple-400 transition-colors"
            />
            <span className="absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full bg-emerald-500 border-2 border-slate-900" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="text-sm font-extrabold text-white group-hover:text-purple-300 transition-colors">
                {userName}
              </h2>
              <span
                className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                  userPlan === 'premium'
                    ? 'bg-amber-400 text-slate-950'
                    : userPlan === 'pro'
                    ? 'bg-purple-600 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {userPlan}
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              {isAr ? 'استوديو صناعة محتوى الأطفال' : 'AI Kids Video Studio'}
            </p>
          </div>
        </div>

        {/* Top Right Action Icons */}
        <div className="flex items-center gap-2 relative">
          {/* Notifications Bell */}
          <div className="relative">
            <button
              onClick={() => {
                triggerHaptic();
                setShowNotifications(!showNotifications);
              }}
              className="relative p-2.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all active:scale-95"
              title="Notifications"
            >
              <Bell className="w-5 h-5 text-amber-400" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-pink-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center animate-pulse">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Notifications Dropdown Popover */}
            {showNotifications && (
              <div className="absolute right-0 top-12 w-80 bg-slate-900 border border-slate-700 rounded-3xl p-4 shadow-2xl z-50 space-y-3 animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-white">
                    <Bell className="w-4 h-4 text-amber-400" />
                    <span>{isAr ? 'الإشعارات والتحديثات' : 'Notifications'}</span>
                  </div>
                  <button
                    onClick={handleMarkAllRead}
                    className="text-[10px] text-purple-400 hover:underline font-semibold"
                  >
                    {isAr ? 'تحديد الكل كمقروء' : 'Mark all read'}
                  </button>
                </div>

                <div className="space-y-2 max-h-64 overflow-y-auto custom-scrollbar">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-2.5 rounded-2xl border text-xs space-y-1 transition-all ${
                        n.read
                          ? 'bg-slate-950/60 border-slate-800/80 text-slate-400'
                          : 'bg-purple-950/30 border-purple-500/30 text-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-white text-[11px]">{n.title[currentLang]}</span>
                        <span className="text-[9px] text-slate-500">{n.time}</span>
                      </div>
                      <p className="text-[10px] leading-relaxed text-slate-300">{n.desc[currentLang]}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Settings Icon */}
          <button
            onClick={() => {
              triggerHaptic();
              onNavigate('settings');
            }}
            className="p-2.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-purple-400 hover:text-purple-300 transition-all active:scale-95"
            title="Studio Settings"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* WELCOME BANNER & AI PROMPT BAR */}
      <div className="relative bg-gradient-to-r from-purple-950/90 via-slate-900 to-slate-900 border border-purple-500/30 p-6 rounded-3xl shadow-2xl overflow-hidden space-y-5">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-60 h-60 bg-pink-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-300 text-[10px] font-extrabold uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400 animate-spin" />
                {isAr ? 'استوديو الذكاء الاصطناعي v2.5' : 'AI Studio v2.5 Engine'}
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
              {isAr ? `مرحباً بك، ${userName} 👋` : `Welcome back, ${userName} 👋`}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              {isAr
                ? 'أنشئ قصص وفيديوهات أطفال بدقة عالية 1080p مع تعليق صوتي ومؤثرات تحريك بضغطة زر.'
                : 'Create multi-scene animated kids stories, videos in 1080p, and voiceovers effortlessly.'}
            </p>
          </div>

          <button
            onClick={() => {
              triggerHaptic();
              onNavigate('pricing');
            }}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-amber-500 to-amber-400 hover:from-amber-400 hover:to-amber-300 text-slate-950 font-black text-xs flex items-center gap-1.5 shadow-lg shadow-amber-950/50 transition-all active:scale-95 shrink-0"
          >
            <Crown className="w-4 h-4 fill-slate-950" />
            <span>{isAr ? 'ترقية الخطة PRO' : 'Upgrade to Pro'}</span>
          </button>
        </div>

        {/* AI Quick Prompt Search Input */}
        <form onSubmit={handleQuickSubmit} className="relative z-10 space-y-3 pt-1">
          <div className="relative">
            <input
              type="text"
              value={searchPrompt}
              onChange={(e) => setSearchPrompt(e.target.value)}
              placeholder={
                isAr
                  ? 'اكتب فكرة قصة جديدة (مثال: الأرنب الشجاع ورحلة الفضاء المحفوفة بالمخاطر)...'
                  : 'Type a story idea (e.g., The Brave Rabbit and the Magic Space Journey)...'
              }
              className="w-full bg-slate-950/90 border border-purple-500/40 rounded-2xl pl-4 pr-28 py-3.5 text-xs text-white placeholder-slate-400 outline-none focus:border-amber-400 shadow-inner font-medium"
            />
            <button
              type="submit"
              className="absolute right-2 top-2 bottom-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs flex items-center gap-1.5 transition-all active:scale-95 shadow-md"
            >
              <Wand2 className="w-3.5 h-3.5 text-amber-300" />
              <span>{isAr ? 'توليد' : 'Generate'}</span>
            </button>
          </div>

          {/* Quick Prompt Chips */}
          <div className="flex items-center gap-2 overflow-x-auto custom-scrollbar pb-1">
            <span className="text-[10px] font-bold text-slate-400 whitespace-nowrap">
              {isAr ? 'مقترحات سريعة:' : 'Quick Ideas:'}
            </span>
            {QUICK_PROMPTS.map((promptObj, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  triggerHaptic();
                  setSearchPrompt(promptObj[currentLang]);
                }}
                className="px-3 py-1 rounded-full bg-slate-950/80 hover:bg-slate-800 border border-slate-800 text-[11px] font-medium text-purple-300 whitespace-nowrap transition-colors"
              >
                {promptObj[currentLang]}
              </button>
            ))}
          </div>
        </form>

        {/* Studio Highlights Pills */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-purple-500/20 text-xs">
          <div className="flex items-center gap-2 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
            <Zap className="w-4 h-4 text-amber-400" />
            <span className="text-[11px] font-bold text-slate-300">{isAr ? 'تصدير 1080p MP4' : '1080p Full HD MP4'}</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
            <Sparkles className="w-4 h-4 text-pink-400" />
            <span className="text-[11px] font-bold text-slate-300">{isAr ? 'أنماط بيكسار 3D' : 'Pixar 3D Illustrations'}</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
            <Volume2 className="w-4 h-4 text-emerald-400" />
            <span className="text-[11px] font-bold text-slate-300">{isAr ? 'تعليق صوتي ذكي' : 'Natural Voiceover'}</span>
          </div>
          <div className="flex items-center gap-2 bg-slate-950/60 p-2.5 rounded-2xl border border-slate-800">
            <CheckCircle2 className="w-4 h-4 text-cyan-400" />
            <span className="text-[11px] font-bold text-slate-300">{isAr ? 'شورتس بدون علامة' : 'No Watermarks'}</span>
          </div>
        </div>
      </div>

      {/* USER STATISTICS CARDS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {/* Stat 1: Stories */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 space-y-1 hover:border-purple-500/30 transition-all">
          <div className="flex items-center justify-between text-purple-400">
            <span className="text-[11px] font-bold text-slate-400">{isAr ? 'القصص المولدَة' : 'Stories Created'}</span>
            <FolderOpen className="w-4 h-4 text-purple-400" />
          </div>
          <p className="text-2xl font-black text-white">{savedStoriesCount}</p>
          <p className="text-[10px] text-slate-500">{isAr ? 'قصة محفوظة في المكتبة' : 'Projects saved in cloud'}</p>
        </div>

        {/* Stat 2: Images */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 space-y-1 hover:border-pink-500/30 transition-all">
          <div className="flex items-center justify-between text-pink-400">
            <span className="text-[11px] font-bold text-slate-400">{isAr ? 'الصور المولدة 3D' : 'Images Rendered'}</span>
            <ImageIcon className="w-4 h-4 text-pink-400" />
          </div>
          <p className="text-2xl font-black text-white">{totalImagesGenerated}</p>
          <p className="text-[10px] text-slate-500">{isAr ? 'مشهد ورسمة بيكسار' : 'Pixar & Disney scenes'}</p>
        </div>

        {/* Stat 3: Videos Exported */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 space-y-1 hover:border-amber-500/30 transition-all">
          <div className="flex items-center justify-between text-amber-400">
            <span className="text-[11px] font-bold text-slate-400">{isAr ? 'الفيديوهات المُصدرَة' : 'Videos Exported'}</span>
            <Film className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-white">{totalVideosExported}</p>
          <p className="text-[10px] text-slate-500">{isAr ? 'فيديو 1080p جاهز' : '1080p Shorts exported'}</p>
        </div>

        {/* Stat 4: AI Credits */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 space-y-1 hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between text-emerald-400">
            <span className="text-[11px] font-bold text-slate-400">{isAr ? 'رصيد الذكاء' : 'AI Credits'}</span>
            <Zap className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-white">{creditsRemaining}</p>
          <p className="text-[10px] text-emerald-400 font-medium">
            {userPlan === 'premium' ? (isAr ? 'غير محدود' : 'Unlimited Plan') : isAr ? 'نقاط متاحة اليوم' : 'Daily points active'}
          </p>
        </div>
      </div>

      {/* RECENT PROJECTS SECTION */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Clock className="w-4 h-4 text-cyan-400" />
            <span>{isAr ? 'آخر المشاريع والقصص' : 'Recent Projects'}</span>
          </h2>

          <button
            onClick={() => {
              triggerHaptic();
              onNavigate('projects');
            }}
            className="text-xs font-bold text-cyan-400 hover:text-cyan-300 flex items-center gap-1 transition-colors"
          >
            <span>{isAr ? 'عرض الكل' : 'View All'}</span>
            <ChevronRight className={`w-4 h-4 ${isAr ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {savedStories.length === 0 ? (
          <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-6 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-slate-950 border border-slate-800 flex items-center justify-center mx-auto text-purple-400">
              <FolderOpen className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm font-bold text-white">
                {isAr ? 'لا توجد مشاريع سابقة بعد' : 'No recent projects found'}
              </p>
              <p className="text-xs text-slate-400 max-w-sm mx-auto mt-1">
                {isAr
                  ? 'ابدأ الآن بإنشاء أول قصة أطفال خيالية باستخدام الذكاء الاصطناعي.'
                  : 'Start by generating your very first kids story video using AI.'}
              </p>
            </div>
            <button
              onClick={() => {
                triggerHaptic();
                onNavigate('studio');
              }}
              className="px-5 py-2.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs shadow-lg transition-all active:scale-95"
            >
              {isAr ? 'أنشئ أول قصة الآن 🪄' : 'Create First Story Now 🪄'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {savedStories.slice(0, 3).map((story) => {
              const coverImg = story.scenes?.[0]?.imageUrl || 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=600&auto=format&fit=crop&q=80';
              return (
                <div
                  key={story.id}
                  className="bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 rounded-3xl p-3.5 flex items-center gap-3.5 shadow-xl hover:-translate-y-0.5 transition-all group"
                >
                  <CachedImage
                    src={coverImg}
                    alt={story.title}
                    className="w-20 h-20 rounded-2xl bg-slate-950 border border-slate-800 shrink-0 group-hover:scale-105 transition-transform"
                  />

                  <div className="flex-1 min-w-0 space-y-1">
                    <h3 className="text-xs font-bold text-white truncate group-hover:text-purple-300 transition-colors">
                      {story.title}
                    </h3>
                    <p className="text-[10px] text-slate-400 line-clamp-1">
                      {story.moral || story.targetAge || 'AI Generated Kids Story'}
                    </p>
                    <div className="flex items-center gap-2 pt-1 text-[10px] font-medium text-slate-500">
                      <span className="px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-300 font-bold border border-purple-500/20">
                        {story.scenes?.length || 8} {isAr ? 'مشهد' : 'Scenes'}
                      </span>
                      <span>{new Date(story.createdAt).toLocaleDateString()}</span>
                    </div>

                    <button
                      onClick={() => {
                        triggerHaptic();
                        if (onSelectStory) onSelectStory(story);
                        else onNavigate('studio');
                      }}
                      className="w-full mt-2 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold flex items-center justify-center gap-1 shadow-md transition-all active:scale-95"
                    >
                      <Play className="w-3 h-3 fill-current" />
                      <span>{isAr ? 'متابعة التعديل والتصدير' : 'Continue Editing'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* STORY TEMPLATES CAROUSEL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span>{isAr ? 'قوالب القصص المجهزة' : 'Story Templates'}</span>
          </h2>
          <span className="text-[10px] text-amber-300 bg-amber-950/80 border border-amber-500/30 px-2.5 py-0.5 rounded-full font-bold">
            1-Tap Preset
          </span>
        </div>

        <div className="flex items-center gap-3.5 overflow-x-auto custom-scrollbar pb-2">
          {STORY_TEMPLATES.map((tmpl) => (
            <div
              key={tmpl.id}
              className={`w-64 shrink-0 bg-slate-900 border border-slate-800 hover:border-amber-500/40 rounded-3xl p-4 space-y-3 shadow-xl transition-all hover:-translate-y-1 relative overflow-hidden flex flex-col justify-between`}
            >
              <div className="space-y-2.5">
                <div className="relative h-28 rounded-2xl overflow-hidden border border-slate-800">
                  <img
                    src={tmpl.coverImg}
                    alt={tmpl.title[currentLang]}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                  <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-slate-950/80 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-slate-800">
                    {tmpl.styleTag}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-bold text-white">{tmpl.title[currentLang]}</h3>
                  <p className="text-[10px] text-slate-400 line-clamp-2 mt-0.5 leading-relaxed">
                    {tmpl.desc[currentLang]}
                  </p>
                </div>
              </div>

              <button
                onClick={() => handleUseTemplate(tmpl)}
                className="w-full py-2 rounded-xl bg-slate-950 hover:bg-purple-600 border border-slate-800 hover:border-purple-400 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 group"
              >
                <Wand2 className="w-3.5 h-3.5 text-amber-300 group-hover:rotate-12 transition-transform" />
                <span>{isAr ? 'استخدام القالب' : 'Use Template'}</span>
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* GRID OF 8 MATERIAL 3 FEATURE CARDS */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-black text-white flex items-center gap-2">
            <Sliders className="w-4 h-4 text-purple-400" />
            <span>{isAr ? 'أدوات وميزات الاستوديو' : 'Studio Core Tools'}</span>
          </h2>
          <span className="text-[10px] text-purple-300 bg-purple-950/80 border border-purple-500/30 px-3 py-1 rounded-full font-bold">
            8 Material 3 Modules
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {cards.map((card) => (
            <div
              key={card.id}
              onClick={card.action}
              className={`group relative bg-slate-900/90 bg-gradient-to-br ${card.gradient} border ${card.borderColor} rounded-3xl p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl cursor-pointer flex flex-col justify-between overflow-hidden`}
            >
              <div className="space-y-3 relative z-10">
                <div className="flex items-center justify-between">
                  <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 group-hover:scale-110 transition-transform shadow-inner">
                    {card.icon}
                  </div>
                  <span
                    className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${card.badgeColor}`}
                  >
                    {card.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-purple-300 transition-colors">
                    {card.title}
                  </h3>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1 leading-relaxed font-medium">
                    {card.subtitle}
                  </p>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between text-xs font-bold text-purple-300 group-hover:text-amber-300 transition-colors relative z-10 border-t border-slate-800/80 mt-3">
                <span>{card.btnText}</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-amber-400" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* FLOATING ACTION BUTTON (FAB) SPEED DIAL */}
      <div className="fixed bottom-20 right-5 z-50 flex flex-col items-end space-y-2">
        {isFabOpen && (
          <div className="flex flex-col items-end space-y-2 animate-fade-in mb-2">
            {/* New Story */}
            <button
              onClick={() => {
                triggerHaptic();
                setIsFabOpen(false);
                onNavigate('studio');
              }}
              className="flex items-center gap-2 bg-purple-600 hover:bg-purple-500 text-white px-4 py-2.5 rounded-2xl font-extrabold text-xs shadow-2xl transition-all active:scale-95"
            >
              <span>{isAr ? 'قصة جديدة' : 'New Story'}</span>
              <Wand2 className="w-4 h-4 text-amber-300" />
            </button>

            {/* New Image */}
            <button
              onClick={() => {
                triggerHaptic();
                setIsFabOpen(false);
                onNavigate('studio');
              }}
              className="flex items-center gap-2 bg-pink-600 hover:bg-pink-500 text-white px-4 py-2.5 rounded-2xl font-extrabold text-xs shadow-2xl transition-all active:scale-95"
            >
              <span>{isAr ? 'صورة بيكسار 3D' : 'Pixar Image'}</span>
              <ImageIcon className="w-4 h-4 text-white" />
            </button>

            {/* New Video */}
            <button
              onClick={() => {
                triggerHaptic();
                setIsFabOpen(false);
                if (onOpenVideoModal) onOpenVideoModal();
                else onNavigate('studio');
              }}
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2.5 rounded-2xl font-extrabold text-xs shadow-2xl transition-all active:scale-95"
            >
              <span>{isAr ? 'فيديو شورتس' : 'Shorts Video'}</span>
              <Film className="w-4 h-4 text-white" />
            </button>

            {/* Voiceover */}
            <button
              onClick={() => {
                triggerHaptic();
                setIsFabOpen(false);
                onNavigate('studio');
              }}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-2xl font-extrabold text-xs shadow-2xl transition-all active:scale-95"
            >
              <span>{isAr ? 'تعليق صوتي' : 'Voiceover'}</span>
              <Volume2 className="w-4 h-4 text-white" />
            </button>
          </div>
        )}

        <button
          onClick={() => {
            triggerHaptic();
            setIsFabOpen(!isFabOpen);
          }}
          className={`w-14 h-14 rounded-3xl bg-gradient-to-r from-purple-600 to-pink-600 text-white flex items-center justify-center shadow-2xl shadow-purple-950/80 border-2 border-purple-400 transition-transform active:scale-90 ${
            isFabOpen ? 'rotate-45 bg-red-600' : ''
          }`}
          title="Quick Action"
        >
          <Plus className="w-7 h-7 stroke-[3]" />
        </button>
      </div>

      {/* MOBILE BOTTOM NAVIGATION DOCK (Sticky M3 Navigation Bar) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-2xl border-t border-purple-500/20 px-4 py-2 shadow-2xl">
        <div className="max-w-md mx-auto flex items-center justify-around">
          {/* Home */}
          <button
            onClick={() => {
              triggerHaptic();
              onNavigate('home');
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-purple-400 transition-all active:scale-90"
          >
            <div className="p-1.5 rounded-xl bg-purple-600/20 text-purple-300 border border-purple-500/40">
              <Home className="w-5 h-5" />
            </div>
            <span>{isAr ? 'الرئيسية' : 'Home'}</span>
          </button>

          {/* Create */}
          <button
            onClick={() => {
              triggerHaptic();
              onNavigate('studio');
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-white transition-all active:scale-90"
          >
            <div className="p-1.5 rounded-xl bg-slate-950 border border-slate-800">
              <PlusCircle className="w-5 h-5 text-amber-400" />
            </div>
            <span>{isAr ? 'إنشاء' : 'Create'}</span>
          </button>

          {/* Projects */}
          <button
            onClick={() => {
              triggerHaptic();
              onNavigate('projects');
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-white transition-all active:scale-90"
          >
            <div className="p-1.5 rounded-xl bg-slate-950 border border-slate-800">
              <FolderOpen className="w-5 h-5 text-cyan-400" />
            </div>
            <span>{isAr ? 'مشاريعي' : 'Projects'}</span>
          </button>

          {/* Profile / Account */}
          <button
            onClick={() => {
              triggerHaptic();
              onNavigate('pricing');
            }}
            className="flex flex-col items-center gap-1 text-[11px] font-bold text-slate-400 hover:text-white transition-all active:scale-90"
          >
            <div className="p-1.5 rounded-xl bg-slate-950 border border-slate-800">
              <UserIcon className="w-5 h-5 text-pink-400" />
            </div>
            <span>{isAr ? 'حسابي' : 'Profile'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
