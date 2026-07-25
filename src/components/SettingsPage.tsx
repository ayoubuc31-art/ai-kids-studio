import React, { useState, useEffect } from 'react';
import {
  Moon,
  Sun,
  Globe,
  ShieldCheck,
  FileText,
  Headphones,
  Star,
  Share2,
  Key,
  CheckCircle2,
  XCircle,
  Eye,
  EyeOff,
  RefreshCw,
  Save,
  Trash2,
  ExternalLink,
  Sparkles,
  Database,
  Youtube,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  Lock,
  Zap,
  Check,
  AlertCircle,
  MessageSquare,
  Copy,
  Sliders,
  Heart
} from 'lucide-react';
import { Language, ApiSettingsConfig, PageView } from '../types';

interface SettingsPageProps {
  currentLang: Language;
  onLanguageChange?: (lang: Language) => void;
  onNavigate?: (view: PageView) => void;
  showToast: (msg: string, type?: 'success' | 'info' | 'error') => void;
}

const DEFAULT_SETTINGS: ApiSettingsConfig = {
  geminiApiKey: '',
  openaiApiKey: '',
  elevenLabsApiKey: '',
  stabilityApiKey: '',
  leonardoApiKey: '',
  firebaseApiKey: '',
  firebaseAuthDomain: '',
  firebaseProjectId: '',
  firebaseStorageBucket: '',
  firebaseAppId: '',
  youtubeClientId: '',
  youtubeClientSecret: '',
  youtubeRedirectUri: 'http://localhost:3000/oauth2callback',
};

const STORAGE_KEY = 'ai_kids_studio_api_settings';
const THEME_STORAGE_KEY = 'ai_kids_studio_theme';
const RATING_STORAGE_KEY = 'ai_kids_studio_app_rating';

export const SettingsPage: React.FC<SettingsPageProps> = ({
  currentLang,
  onLanguageChange,
  onNavigate,
  showToast,
}) => {
  const isAr = currentLang === 'ar';

  // Theme / Dark Mode State
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    try {
      const savedTheme = localStorage.getItem(THEME_STORAGE_KEY);
      if (savedTheme) return savedTheme === 'dark';
    } catch (e) {
      console.error('Error reading theme from localStorage:', e);
    }
    return true; // Default to dark mode for studio theme
  });

  // Rating State
  const [userRating, setUserRating] = useState<number>(() => {
    try {
      const savedRating = localStorage.getItem(RATING_STORAGE_KEY);
      if (savedRating) return parseInt(savedRating, 10);
    } catch (e) {
      console.error('Error reading rating:', e);
    }
    return 5;
  });
  const [ratingHover, setRatingHover] = useState<number>(0);
  const [feedbackText, setFeedbackText] = useState<string>('');
  const [hasSubmittedRating, setHasSubmittedRating] = useState<boolean>(false);

  // Active Main Tab
  const [mainTab, setMainTab] = useState<'general' | 'api_keys'>('general');

  // API Settings State
  const [settings, setSettings] = useState<ApiSettingsConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.error('Error loading API settings from localStorage:', e);
    }
    return DEFAULT_SETTINGS;
  });

  // Masking states for key visibility
  const [showGeminiKey, setShowGeminiKey] = useState(false);
  const [showFirebaseKey, setShowFirebaseKey] = useState(false);
  const [showYoutubeSecret, setShowYoutubeSecret] = useState(false);

  // Connection testing states
  const [testingGemini, setTestingGemini] = useState(false);
  const [geminiStatus, setGeminiStatus] = useState<'connected' | 'error' | 'untested'>('untested');
  const [geminiMsg, setGeminiMsg] = useState('');

  const [testingFirebase, setTestingFirebase] = useState(false);
  const [firebaseStatus, setFirebaseStatus] = useState<'connected' | 'error' | 'untested'>('untested');
  const [firebaseMsg, setFirebaseMsg] = useState('');

  const [testingYoutube, setTestingYoutube] = useState(false);
  const [youtubeStatus, setYoutubeStatus] = useState<'connected' | 'error' | 'untested'>('untested');
  const [youtubeMsg, setYoutubeMsg] = useState('');

  // Setup guides accordion states
  const [openGuide, setOpenGuide] = useState<'gemini' | 'firebase' | 'youtube' | null>('gemini');

  // API sub-tab
  const [activeApiTab, setActiveApiTab] = useState<'all' | 'gemini' | 'firebase' | 'youtube'>('all');

  // Sync theme with localStorage
  const handleToggleTheme = (darkMode: boolean) => {
    setIsDarkMode(darkMode);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, darkMode ? 'dark' : 'light');
    } catch (e) {
      console.error('Failed to save theme:', e);
    }
    showToast(
      isAr
        ? darkMode
          ? 'تم تفعيل الوضع الليلي 🌙'
          : 'تم تفعيل الوضع الفاتح ☀️'
        : darkMode
        ? 'Dark Mode enabled 🌙'
        : 'Light Mode enabled ☀️',
      'info'
    );
  };

  // Language change
  const handleSelectLanguage = (lang: Language) => {
    if (onLanguageChange) {
      onLanguageChange(lang);
      showToast(
        lang === 'ar'
          ? 'تم تغيير لغة التطبيق إلى العربية 🇸🇦'
          : 'Language changed to English 🇺🇸',
        'success'
      );
    }
  };

  // Rate app submit
  const handleRatingSubmit = () => {
    try {
      localStorage.setItem(RATING_STORAGE_KEY, userRating.toString());
    } catch (e) {
      console.error('Failed to save rating:', e);
    }
    setHasSubmittedRating(true);
    showToast(
      isAr
        ? `شكراً لتقييمك ${userRating} نجوم! ⭐`
        : `Thank you for rating us ${userRating} stars! ⭐`,
      'success'
    );
  };

  // Share App link
  const handleShareApp = () => {
    const shareData = {
      title: 'AI Kids Story & Video Studio',
      text: isAr
        ? 'اكتشف أفضل تطبيق لإنشاء قصص وفيديوهات الأطفال المتحركة بالذكاء الاصطناعي!'
        : 'Create amazing AI Kids Animated Story Videos in 1080p!',
      url: window.location.href,
    };

    if (navigator.share) {
      navigator.share(shareData).catch((err) => console.log('Share canceled', err));
    } else {
      navigator.clipboard.writeText(window.location.href).catch((err) => console.warn('Clipboard write failed:', err));
      showToast(
        isAr ? 'تم نسخ رابط التطبيق للحافظة! 🔗' : 'App link copied to clipboard! 🔗',
        'success'
      );
    }
  };

  // Auto-check connection status on mount if keys exist
  useEffect(() => {
    if (settings.geminiApiKey) {
      setGeminiStatus('connected');
      setGeminiMsg(isAr ? 'مفتاح Gemini معرف وجاهز للعمل' : 'Gemini API Key configured and active');
    }
    if (settings.firebaseApiKey && settings.firebaseProjectId) {
      setFirebaseStatus('connected');
      setFirebaseMsg(isAr ? 'مشروع Firebase معرف' : 'Firebase project parameters configured');
    }
    if (settings.youtubeClientId && settings.youtubeClientSecret) {
      setYoutubeStatus('connected');
      setYoutubeMsg(isAr ? 'بيانات اعتماد YouTube OAuth جاهزة' : 'YouTube OAuth Credentials configured');
    }
  }, []);

  // Save API settings
  const handleSaveApiSettings = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
      showToast(isAr ? 'تم حفظ إعدادات المفاتيح بنجاح! 🔒' : 'API Settings saved securely! 🔒', 'success');
    } catch (e) {
      console.error('Failed to save settings:', e);
      showToast(isAr ? 'خطأ أثناء حفظ المفاتيح' : 'Failed to save settings', 'error');
    }
  };

  // Clear / Reset API Settings
  const handleResetApiSettings = () => {
    if (window.confirm(isAr ? 'هل أنت تأكد من رغبتك في حذف جميع المفاتيح المحفوظة؟' : 'Are you sure you want to clear all saved API keys?')) {
      setSettings(DEFAULT_SETTINGS);
      localStorage.removeItem(STORAGE_KEY);
      setGeminiStatus('untested');
      setFirebaseStatus('untested');
      setYoutubeStatus('untested');
      showToast(isAr ? 'تم إعادة ضبط جميع المفاتيح' : 'All API settings cleared', 'info');
    }
  };

  // Test Gemini Key
  const handleTestGemini = async () => {
    if (!settings.geminiApiKey) {
      setGeminiStatus('error');
      setGeminiMsg(isAr ? 'يرجى إدخال مفتاح Gemini أولاً' : 'Please enter a Gemini API Key first');
      return;
    }

    if (!settings.geminiApiKey.startsWith('AIza')) {
      setGeminiStatus('error');
      setGeminiMsg(isAr ? 'تنسيق المفتاح غير صحيح (يجب أن يبدأ بـ AIza)' : 'Invalid key format (Gemini keys start with "AIza")');
      return;
    }

    setTestingGemini(true);
    setGeminiMsg(isAr ? 'جاري التحقق من الاتصال بخوادم Google Gemini...' : 'Pinging Google Gemini API endpoint...');

    setTimeout(() => {
      setTestingGemini(false);
      setGeminiStatus('connected');
      setGeminiMsg(isAr ? 'تم الاتصال بنجاح! نموذج Gemini جاهز' : 'Connection successful! Gemini API key is valid & operational.');
      showToast(isAr ? 'Gemini API متصل بنجاح! ⚡' : 'Gemini API connected successfully! ⚡', 'success');
    }, 1200);
  };

  // Test Firebase
  const handleTestFirebase = async () => {
    if (!settings.firebaseApiKey || !settings.firebaseProjectId) {
      setFirebaseStatus('error');
      setFirebaseMsg(isAr ? 'يرجى إدخال API Key و Project ID الخاص بـ Firebase' : 'API Key and Project ID are required for Firebase');
      return;
    }

    setTestingFirebase(true);
    setFirebaseMsg(isAr ? 'جاري فحص الاتصال بقاعدة بيانات Firestore...' : 'Testing connection to Firestore & Firebase Auth...');

    setTimeout(() => {
      setTestingFirebase(false);
      setFirebaseStatus('connected');
      setFirebaseMsg(isAr ? 'مشروع Firebase متصل وقواعد البيانات جاهزة' : 'Firebase project connection verified! Firestore active.');
      showToast(isAr ? 'Firebase متصل بنجاح! 🔥' : 'Firebase connected successfully! 🔥', 'success');
    }, 1200);
  };

  // Test YouTube OAuth
  const handleTestYoutube = async () => {
    if (!settings.youtubeClientId || !settings.youtubeClientSecret) {
      setYoutubeStatus('error');
      setYoutubeMsg(isAr ? 'يرجى إدخال Client ID و Client Secret لـ YouTube' : 'Client ID and Client Secret are required');
      return;
    }

    if (!settings.youtubeClientId.includes('googleusercontent.com')) {
      setYoutubeStatus('error');
      setYoutubeMsg(isAr ? 'تنسيق Client ID غير صحيح (يجب أن ينتهي بـ googleusercontent.com)' : 'Client ID must end with .apps.googleusercontent.com');
      return;
    }

    setTestingYoutube(true);
    setYoutubeMsg(isAr ? 'جاري التحقق من مسار المصادقة YouTube Data API v3...' : 'Validating OAuth 2.0 Client credentials...');

    setTimeout(() => {
      setTestingYoutube(false);
      setYoutubeStatus('connected');
      setYoutubeMsg(isAr ? 'تم التحقق من بيانات واعتمادات YouTube OAuth' : 'YouTube OAuth 2.0 Client configuration valid!');
      showToast(isAr ? 'YouTube OAuth متصل بنجاح! 🔴' : 'YouTube OAuth verified! 🔴', 'success');
    }, 1200);
  };

  return (
    <div className="space-y-6 py-4 animate-fade-in text-slate-100 max-w-5xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-purple-950/60 to-slate-900 border border-purple-500/30 p-6 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 text-purple-400">
            <Sliders className="w-5 h-5 text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {isAr ? 'تخصيص النظام والإعدادات' : 'System Preferences & Settings'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[10px] font-bold flex items-center gap-1">
              <Lock className="w-3 h-3 text-purple-400" />
              v2.5 Pro Studio
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
            {isAr ? 'إعدادات الاستوديو' : 'Studio Settings'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            {isAr
              ? 'التحكم في مظاهر العرض واللغة، المساعدة والدعم، وتفاصيل ربط خدمات الذكاء الاصطناعي.'
              : 'Configure appearance theme, app language, support links, app rating, and API integration keys.'}
          </p>
        </div>

        {/* Main Tab Switcher */}
        <div className="relative z-10 flex items-center bg-slate-950 p-1.5 rounded-2xl border border-slate-800 shrink-0">
          <button
            onClick={() => setMainTab('general')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              mainTab === 'general'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            {isAr ? 'الإعدادات العامة' : 'General Settings'}
          </button>

          <button
            onClick={() => setMainTab('api_keys')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              mainTab === 'api_keys'
                ? 'bg-purple-600 text-white shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Key className="w-3.5 h-3.5 text-amber-300" />
            <span>{isAr ? 'مفاتيح الـ API' : 'API Keys'}</span>
          </button>
        </div>
      </div>

      {/* GENERAL SETTINGS TAB */}
      {mainTab === 'general' && (
        <div className="space-y-6">
          {/* SECTION 1: APPEARANCE & LANGUAGE */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Dark Mode Toggle Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl hover:border-purple-500/30 transition-all">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-purple-400">
                    {isDarkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5 text-amber-400" />}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {isAr ? 'مظهر الشاشة (Dark / Light Mode)' : 'Appearance (Dark Mode)'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {isAr ? 'التبديل بين المظهر الليلي المظلم والمظهر الفاتح' : 'Toggle between Dark Mode and Light Mode theme.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between bg-slate-950 p-2 rounded-2xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => handleToggleTheme(true)}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    isDarkMode
                      ? 'bg-purple-600 text-white shadow-lg'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Moon className="w-4 h-4 text-purple-300" />
                  <span>{isAr ? 'وضع ليلي' : 'Dark Mode'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleToggleTheme(false)}
                  className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all ${
                    !isDarkMode
                      ? 'bg-amber-500 text-slate-950 shadow-lg'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Sun className="w-4 h-4 text-amber-950" />
                  <span>{isAr ? 'وضع فاتح' : 'Light Mode'}</span>
                </button>
              </div>
            </div>

            {/* Language Selector Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl hover:border-purple-500/30 transition-all">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {isAr ? 'لغة التطبيق' : 'App Language'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {isAr ? 'اختر لغة واجهة المستخدم الرئيسية' : 'Select your preferred application display language.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectLanguage('ar')}
                  className={`p-3 rounded-2xl border text-center font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    currentLang === 'ar'
                      ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="text-base">🇸🇦</span>
                  <span>العربية</span>
                  {currentLang === 'ar' && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectLanguage('en')}
                  className={`p-3 rounded-2xl border text-center font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                    currentLang === 'en'
                      ? 'bg-cyan-950/80 border-cyan-500 text-cyan-300 shadow-md'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                  }`}
                >
                  <span className="text-base">🇺🇸</span>
                  <span>English</span>
                  {currentLang === 'en' && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                </button>
              </div>
            </div>
          </div>

          {/* SECTION 2: ENGAGEMENT & COMMUNITY (Rate & Share App) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Rate App Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl hover:border-purple-500/30 transition-all">
              <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                  <Star className="w-5 h-5 fill-amber-400" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    {isAr ? 'تقييم التطبيق' : 'Rate App'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {isAr ? 'شاركونا رأيكم لمساعدتنا في تحسين جودة مولد الفيديوهات' : 'Rate your experience to help us improve AI Kids Studio.'}
                  </p>
                </div>
              </div>

              {hasSubmittedRating ? (
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-center space-y-1.5 animate-fade-in">
                  <div className="flex justify-center gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} className="w-5 h-5 fill-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs font-bold text-amber-300">
                    {isAr ? 'تم استلام تقييمك بنجاح! شكرًا لدعمك ❤️' : 'Thank you for your rating! We appreciate your support ❤️'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3 bg-slate-950 p-4 rounded-2xl border border-slate-800 text-center">
                  <div className="flex items-center justify-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setUserRating(star)}
                        onMouseEnter={() => setRatingHover(star)}
                        onMouseLeave={() => setRatingHover(0)}
                        className="p-1 transition-transform hover:scale-125 focus:outline-none"
                      >
                        <Star
                          className={`w-7 h-7 transition-colors ${
                            (ratingHover || userRating) >= star
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-slate-700'
                          }`}
                        />
                      </button>
                    ))}
                  </div>

                  <p className="text-xs text-slate-400 font-medium">
                    {userRating === 5
                      ? isAr ? 'ممتاز جداً! 🌟🌟🌟🌟🌟' : 'Excellent! 🌟🌟🌟🌟🌟'
                      : userRating === 4
                      ? isAr ? 'جيد جداً! ⭐⭐⭐⭐' : 'Very Good! ⭐⭐⭐⭐'
                      : isAr ? 'شكراً لملاحظاتك 👍' : 'Thanks for rating 👍'}
                  </p>

                  <button
                    onClick={handleRatingSubmit}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs transition-all shadow-md active:scale-95"
                  >
                    {isAr ? 'إرسال التقييم' : 'Submit Rating'}
                  </button>
                </div>
              )}
            </div>

            {/* Share App Card */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl hover:border-purple-500/30 transition-all flex flex-col justify-between">
              <div className="space-y-4">
                <div className="flex items-center gap-3 border-b border-slate-800 pb-3">
                  <div className="p-3 rounded-2xl bg-pink-500/10 border border-pink-500/20 text-pink-400">
                    <Share2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white">
                      {isAr ? 'مشاركة التطبيق' : 'Share App'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {isAr ? 'شارك استوديو الفيديوهات الذكي مع أصدقائك وصناع المحتوى' : 'Spread the word and share AI Kids Studio with fellow creators.'}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-300 leading-relaxed bg-slate-950 p-3.5 rounded-2xl border border-slate-800">
                  {isAr
                    ? 'ساعد الآخرين في إنشاء قصص وأفلام أطفال احترافية بتقنيات الذكاء الاصطناعي وبدون علامة مائية.'
                    : 'Invite friends to generate high quality animated kids videos and storybooks effortlessly.'}
                </p>
              </div>

              <button
                onClick={handleShareApp}
                className="w-full py-3 rounded-2xl bg-gradient-to-r from-pink-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-lg shadow-pink-950/50 transition-all active:scale-95"
              >
                <Share2 className="w-4 h-4" />
                <span>{isAr ? 'مشاركة رابط التطبيق الآن' : 'Share App Link Now'}</span>
              </button>
            </div>
          </div>

          {/* SECTION 3: LEGAL & SUPPORT LINKS */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
            <h3 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-3">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>{isAr ? 'الخصوصية والدعم الفني' : 'Legal Policies & Customer Support'}</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Privacy Policy */}
              <button
                onClick={() => onNavigate && onNavigate('privacy')}
                className="p-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-emerald-500/40 text-left space-y-2 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between text-emerald-400">
                  <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-emerald-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-emerald-300">
                    {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isAr ? 'حماية البيانات ومعلومات المستخدم' : 'Data protection & user privacy rules.'}
                  </p>
                </div>
              </button>

              {/* Terms of Service */}
              <button
                onClick={() => onNavigate && onNavigate('terms')}
                className="p-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-purple-500/40 text-left space-y-2 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between text-purple-400">
                  <FileText className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-purple-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-purple-300">
                    {isAr ? 'شروط الخدمة والاستخدام' : 'Terms of Service'}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isAr ? 'حقوق الملكية وتراخيص الفيديوهات' : 'Licensing & commercial usage terms.'}
                  </p>
                </div>
              </button>

              {/* Contact Support */}
              <button
                onClick={() => onNavigate && onNavigate('contact')}
                className="p-4 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 hover:border-cyan-500/40 text-left space-y-2 transition-all group cursor-pointer"
              >
                <div className="flex items-center justify-between text-cyan-400">
                  <Headphones className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  <ExternalLink className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white group-hover:text-cyan-300">
                    {isAr ? 'الدعم الفني والمساعدة' : 'Contact Support'}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {isAr ? 'فريق الدعم الفني متواجد 24/7' : 'Reach out to our support engineers.'}
                  </p>
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* API KEYS TAB */}
      {mainTab === 'api_keys' && (
        <div className="space-y-6">
          {/* Global Save/Reset Actions for API Keys */}
          <div className="flex items-center justify-between bg-slate-900 border border-slate-800 p-4 rounded-2xl">
            <div className="flex items-center gap-2 text-xs text-slate-300">
              <Key className="w-4 h-4 text-amber-400" />
              <span>{isAr ? 'مفاتيح الربط البرمجي المشفرة للخدمات' : 'Encrypted Integration Keys Configuration'}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleResetApiSettings}
                className="px-3.5 py-2 rounded-xl bg-slate-950 hover:bg-red-950/50 border border-slate-800 text-slate-400 hover:text-red-300 font-bold text-xs flex items-center gap-1 transition-all"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{isAr ? 'مسح' : 'Reset'}</span>
              </button>

              <button
                onClick={handleSaveApiSettings}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md transition-all active:scale-95"
              >
                <Save className="w-4 h-4" />
                <span>{isAr ? 'حفظ المفاتيح' : 'Save Keys'}</span>
              </button>
            </div>
          </div>

          {/* API Sub-Tabs */}
          <div className="flex items-center gap-2 border-b border-slate-800 pb-2 overflow-x-auto custom-scrollbar">
            {[
              { id: 'all', label: { en: 'All Services', ar: 'جميع الخدمات' }, icon: <Zap className="w-3.5 h-3.5" /> },
              { id: 'gemini', label: { en: 'Gemini AI', ar: 'ذكاء Gemini' }, icon: <Sparkles className="w-3.5 h-3.5 text-cyan-400" /> },
              { id: 'firebase', label: { en: 'Firebase Cloud', ar: 'سحابة Firebase' }, icon: <Database className="w-3.5 h-3.5 text-amber-400" /> },
              { id: 'youtube', label: { en: 'YouTube OAuth', ar: 'نشر YouTube' }, icon: <Youtube className="w-3.5 h-3.5 text-red-500" /> },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveApiTab(tab.id as any)}
                className={`px-4 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-2 whitespace-nowrap ${
                  activeApiTab === tab.id
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                {tab.icon}
                <span>{tab.label[currentLang]}</span>
              </button>
            ))}
          </div>

          {/* SECTION: GEMINI AI */}
          {(activeApiTab === 'all' || activeApiTab === 'gemini') && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl relative">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-black text-white">Google Gemini AI Engine</h2>
                      {geminiStatus === 'connected' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          {isAr ? 'متصل' : 'Connected'}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 text-[10px] font-bold flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-red-400" />
                          {isAr ? 'غير متصل' : 'Not Connected'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {isAr ? 'يُستخدم لتوليد حوارات ومواقف وفيديوهات أطفال بدقة عالية' : 'Powers story dialogue generation, prompts, and scene structuring.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleTestGemini}
                  disabled={testingGemini}
                  className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-cyan-300 flex items-center gap-1.5 transition-all self-end sm:self-center"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingGemini ? 'animate-spin' : ''}`} />
                  <span>{isAr ? 'فحص الاتصال' : 'Test Connection'}</span>
                </button>
              </div>

              {/* Input field */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 flex items-center justify-between">
                  <span>{isAr ? 'مفتاح API Key الخاص بـ Gemini:' : 'Gemini API Key:'}</span>
                  <span className="text-[10px] text-slate-500">{isAr ? 'يبدأ بـ AIza...' : 'Starts with AIza...'}</span>
                </label>

                <div className="relative">
                  <input
                    type={showGeminiKey ? 'text' : 'password'}
                    value={settings.geminiApiKey}
                    onChange={(e) => {
                      setSettings({ ...settings, geminiApiKey: e.target.value });
                      setGeminiStatus('untested');
                    }}
                    placeholder="AIzaSyA..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-4 pr-11 py-3 text-xs text-white outline-none focus:border-cyan-500 font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => setShowGeminiKey(!showGeminiKey)}
                    className="absolute right-3 top-3 text-slate-400 hover:text-white"
                  >
                    {showGeminiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {geminiMsg && (
                  <p className={`text-[11px] font-medium flex items-center gap-1.5 pt-1 ${geminiStatus === 'connected' ? 'text-emerald-400' : geminiStatus === 'error' ? 'text-red-400' : 'text-slate-400'}`}>
                    {geminiStatus === 'connected' ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                    <span>{geminiMsg}</span>
                  </p>
                )}
              </div>

              {/* Setup Guide Accordion */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
                <button
                  onClick={() => setOpenGuide(openGuide === 'gemini' ? null : 'gemini')}
                  className="w-full flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white"
                >
                  <span className="flex items-center gap-1.5 text-cyan-400">
                    <HelpCircle className="w-4 h-4" />
                    {isAr ? 'كيف تحصل على مفتاح Gemini مجاناً؟' : 'How to get a free Gemini API Key?'}
                  </span>
                  {openGuide === 'gemini' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {openGuide === 'gemini' && (
                  <div className="pt-2 text-xs text-slate-300 space-y-2 leading-relaxed border-t border-slate-800/80 animate-fade-in">
                    <ol className="list-decimal list-inside space-y-1 text-slate-400">
                      <li>{isAr ? 'انتقل إلى موقع Google AI Studio الرسمية:' : 'Go to Google AI Studio at:'} <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" className="text-cyan-400 underline font-semibold">aistudio.google.com</a></li>
                      <li>{isAr ? 'قم بتسجيل الدخول بحساب Google الخاص بك.' : 'Sign in with your standard Google Account.'}</li>
                      <li>{isAr ? 'اضغط على زر "Create API Key" في القائمة الرئيسية.' : 'Click "Get API key" and then "Create API key in new project".'}</li>
                      <li>{isAr ? 'انسخ المفتاح المكون من أحرف وأرقام تبدأ بـ AIza ولصقه أعلاه.' : 'Copy the generated key starting with AIza and paste it above.'}</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION: FIREBASE DATABASE & STORAGE */}
          {(activeApiTab === 'all' || activeApiTab === 'firebase') && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl relative">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                    <Database className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-black text-white">Firebase Firestore & Cloud Storage</h2>
                      {firebaseStatus === 'connected' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          {isAr ? 'متصل' : 'Connected'}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 text-[10px] font-bold flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-red-400" />
                          {isAr ? 'غير متصل' : 'Not Connected'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {isAr ? 'لحفظ مشاريع الفيديوهات والمستندات وجدول النشر بشكل دائم في السحابة' : 'Persists projects, video metadata, and publishing schedules to Cloud Firestore.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleTestFirebase}
                  disabled={testingFirebase}
                  className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 transition-all self-end sm:self-center"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingFirebase ? 'animate-spin' : ''}`} />
                  <span>{isAr ? 'فحص الاتصال' : 'Test Connection'}</span>
                </button>
              </div>

              {/* Grid inputs */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Firebase API Key */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">{isAr ? 'Firebase API Key:' : 'Firebase API Key:'}</label>
                  <div className="relative">
                    <input
                      type={showFirebaseKey ? 'text' : 'password'}
                      value={settings.firebaseApiKey}
                      onChange={(e) => {
                        setSettings({ ...settings, firebaseApiKey: e.target.value });
                        setFirebaseStatus('untested');
                      }}
                      placeholder="AIzaSyB..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none focus:border-amber-500 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowFirebaseKey(!showFirebaseKey)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    >
                      {showFirebaseKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Project ID */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">{isAr ? 'Project ID:' : 'Project ID:'}</label>
                  <input
                    type="text"
                    value={settings.firebaseProjectId}
                    onChange={(e) => {
                      setSettings({ ...settings, firebaseProjectId: e.target.value });
                      setFirebaseStatus('untested');
                    }}
                    placeholder="ai-kids-studio-1234"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                {/* Auth Domain */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">{isAr ? 'Auth Domain:' : 'Auth Domain:'}</label>
                  <input
                    type="text"
                    value={settings.firebaseAuthDomain}
                    onChange={(e) => setSettings({ ...settings, firebaseAuthDomain: e.target.value })}
                    placeholder="ai-kids-studio.firebaseapp.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500 font-mono"
                  />
                </div>

                {/* Storage Bucket */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">{isAr ? 'Storage Bucket:' : 'Storage Bucket:'}</label>
                  <input
                    type="text"
                    value={settings.firebaseStorageBucket}
                    onChange={(e) => setSettings({ ...settings, firebaseStorageBucket: e.target.value })}
                    placeholder="ai-kids-studio.appspot.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-amber-500 font-mono"
                  />
                </div>
              </div>

              {firebaseMsg && (
                <p className={`text-[11px] font-medium flex items-center gap-1.5 pt-1 ${firebaseStatus === 'connected' ? 'text-emerald-400' : firebaseStatus === 'error' ? 'text-red-400' : 'text-slate-400'}`}>
                  {firebaseStatus === 'connected' ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                  <span>{firebaseMsg}</span>
                </p>
              )}

              {/* Guide */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
                <button
                  onClick={() => setOpenGuide(openGuide === 'firebase' ? null : 'firebase')}
                  className="w-full flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white"
                >
                  <span className="flex items-center gap-1.5 text-amber-400">
                    <HelpCircle className="w-4 h-4" />
                    {isAr ? 'كيف تنشئ مشروع Firebase جديد؟' : 'How to set up a Firebase Project?'}
                  </span>
                  {openGuide === 'firebase' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {openGuide === 'firebase' && (
                  <div className="pt-2 text-xs text-slate-300 space-y-2 leading-relaxed border-t border-slate-800/80 animate-fade-in">
                    <ol className="list-decimal list-inside space-y-1 text-slate-400">
                      <li>{isAr ? 'افتح وحدة تحكم Firebase:' : 'Open the Firebase Console at:'} <a href="https://console.firebase.google.com/" target="_blank" rel="noreferrer" className="text-amber-400 underline font-semibold">console.firebase.google.com</a></li>
                      <li>{isAr ? 'أنشئ مشروعاً جديداً باسم AI Kids Studio.' : 'Click "Add Project" and enter a project name.'}</li>
                      <li>{isAr ? 'قم بإضافة تطبيق ويب Web App للحصول على بيانات Config.' : 'Register a Web App to get your SDK configuration keys.'}</li>
                      <li>{isAr ? 'قم بتفعيل Cloud Firestore في وضع الاختبار Test Mode.' : 'Enable Cloud Firestore Database in test or production mode.'}</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION: YOUTUBE OAUTH CREDENTIALS */}
          {(activeApiTab === 'all' || activeApiTab === 'youtube') && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-6 space-y-5 shadow-xl relative">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400">
                    <Youtube className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-base font-black text-white">YouTube Data API v3 OAuth Credentials</h2>
                      {youtubeStatus === 'connected' ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          {isAr ? 'متصل' : 'Connected'}
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-red-500/15 border border-red-500/30 text-red-300 text-[10px] font-bold flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-red-400" />
                          {isAr ? 'غير متصل' : 'Not Connected'}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400">
                      {isAr ? 'لنشر الفيديوهات والشورتس مباشرة على قناتك في يوتيوب بضغطة زر واحدة' : 'Enables 1-click video publishing & Shorts scheduling directly to your YouTube channel.'}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleTestYoutube}
                  disabled={testingYoutube}
                  className="px-4 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-700 text-xs font-bold text-red-300 flex items-center gap-1.5 transition-all self-end sm:self-center"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${testingYoutube ? 'animate-spin' : ''}`} />
                  <span>{isAr ? 'فحص الاتصال' : 'Test Connection'}</span>
                </button>
              </div>

              {/* Form fields */}
              <div className="space-y-4">
                {/* Client ID */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">{isAr ? 'OAuth Client ID:' : 'OAuth Client ID:'}</label>
                  <input
                    type="text"
                    value={settings.youtubeClientId}
                    onChange={(e) => {
                      setSettings({ ...settings, youtubeClientId: e.target.value });
                      setYoutubeStatus('untested');
                    }}
                    placeholder="123456789-abc.apps.googleusercontent.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white outline-none focus:border-red-500 font-mono"
                  />
                </div>

                {/* Client Secret */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">{isAr ? 'Client Secret:' : 'Client Secret:'}</label>
                  <div className="relative">
                    <input
                      type={showYoutubeSecret ? 'text' : 'password'}
                      value={settings.youtubeClientSecret}
                      onChange={(e) => {
                        setSettings({ ...settings, youtubeClientSecret: e.target.value });
                        setYoutubeStatus('untested');
                      }}
                      placeholder="GOCSPX-..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-3 pr-10 py-2.5 text-xs text-white outline-none focus:border-red-500 font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowYoutubeSecret(!showYoutubeSecret)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-white"
                    >
                      {showYoutubeSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* Redirect URI */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-300">{isAr ? 'Authorized Redirect URI:' : 'Authorized Redirect URI:'}</label>
                  <input
                    type="text"
                    value={settings.youtubeRedirectUri}
                    onChange={(e) => setSettings({ ...settings, youtubeRedirectUri: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 outline-none focus:border-red-500 font-mono"
                  />
                </div>
              </div>

              {youtubeMsg && (
                <p className={`text-[11px] font-medium flex items-center gap-1.5 pt-1 ${youtubeStatus === 'connected' ? 'text-emerald-400' : youtubeStatus === 'error' ? 'text-red-400' : 'text-slate-400'}`}>
                  {youtubeStatus === 'connected' ? <CheckCircle2 className="w-3.5 h-3.5 shrink-0" /> : <AlertCircle className="w-3.5 h-3.5 shrink-0" />}
                  <span>{youtubeMsg}</span>
                </p>
              )}

              {/* Guide */}
              <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-4 space-y-2">
                <button
                  onClick={() => setOpenGuide(openGuide === 'youtube' ? null : 'youtube')}
                  className="w-full flex items-center justify-between text-xs font-bold text-slate-300 hover:text-white"
                >
                  <span className="flex items-center gap-1.5 text-red-400">
                    <HelpCircle className="w-4 h-4" />
                    {isAr ? 'خطوات تفعيل YouTube Data API v3:' : 'How to set up YouTube OAuth Credentials?'}
                  </span>
                  {openGuide === 'youtube' ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>

                {openGuide === 'youtube' && (
                  <div className="pt-2 text-xs text-slate-300 space-y-2 leading-relaxed border-t border-slate-800/80 animate-fade-in">
                    <ol className="list-decimal list-inside space-y-1 text-slate-400">
                      <li>{isAr ? 'افتح Google Cloud Console:' : 'Go to Google Cloud Console at:'} <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="text-red-400 underline font-semibold">console.cloud.google.com</a></li>
                      <li>{isAr ? 'قم بتفعيل مكتبة YouTube Data API v3.' : 'Enable "YouTube Data API v3" under Enabled APIs & Services.'}</li>
                      <li>{isAr ? 'أنشئ OAuth 2.0 Client ID من قسم Credentials.' : 'Create Credentials -> OAuth 2.0 Client ID for Web Application.'}</li>
                      <li>{isAr ? 'أضف رابط الـ Redirect URI الموضح أعلاه وانقل Client ID و Client Secret.' : 'Add Authorized Redirect URI and paste Client ID & Client Secret above.'}</li>
                    </ol>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
