import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomeDashboard } from './components/HomeDashboard';
import { LandingPage } from './components/LandingPage';
import { TopicForm } from './components/TopicForm';
import { SceneCard } from './components/SceneCard';
import { YouTubeMetadata } from './components/YouTubeMetadata';
import { HistoryDrawer } from './components/HistoryDrawer';
import { AuthModal } from './components/AuthModal';
import { AdMobBanner } from './components/AdMobBanner';
import { Toast } from './components/Toast';
import { SplashScreen } from './components/SplashScreen';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ErrorModal } from './components/ErrorModal';
import { SkeletonLoader } from './components/SkeletonLoader';
import { StoryProject, Language, StoryLength, ArtStyle, User, PageView, PlanType } from './types';
import { getCurrentUser, incrementUserGenerations, updateUserPlan, subscribeToAuthChanges } from './utils/auth';
import { saveStoryToFirebase } from './lib/firebaseStories';
import { analytics } from './utils/analytics';
import { Copy, Check, Sparkles, BookOpen, Layers, Download, Wand2, FileText, Zap } from 'lucide-react';
import { downloadAsPDF, downloadAsDOCX, downloadAsText } from './utils/export';

// Code Splitting / Lazy Loading for Performance
const ProjectsPage = lazy(() => import('./components/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const PricingPage = lazy(() => import('./components/PricingPage').then(m => ({ default: m.PricingPage })));
const AdminDashboard = lazy(() => import('./components/AdminDashboard').then(m => ({ default: m.AdminDashboard })));
const ContactPage = lazy(() => import('./components/ContactPage').then(m => ({ default: m.ContactPage })));
const LegalPage = lazy(() => import('./components/LegalPage').then(m => ({ default: m.LegalPage })));
const YouTubeStudio = lazy(() => import('./components/YouTubeStudio').then(m => ({ default: m.YouTubeStudio })));
const ExportVideoPage = lazy(() => import('./components/ExportVideoPage').then(m => ({ default: m.ExportVideoPage })));
const ContentCalendar = lazy(() => import('./components/ContentCalendar').then(m => ({ default: m.ContentCalendar })));
const AITrendsPage = lazy(() => import('./components/AITrendsPage').then(m => ({ default: m.AITrendsPage })));
const SettingsPage = lazy(() => import('./components/SettingsPage').then(m => ({ default: m.SettingsPage })));

export function App() {
  const [showSplash, setShowSplash] = useState<boolean>(true);
  const [currentView, setCurrentView] = useState<PageView>('home');
  const [currentLang, setCurrentLang] = useState<Language>('en');
  const [currentStory, setCurrentStory] = useState<StoryProject | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [savedStories, setSavedStories] = useState<StoryProject[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedMaster, setCopiedMaster] = useState(false);

  // Error Modal State
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [retryAction, setRetryAction] = useState<(() => void) | undefined>(undefined);

  // Theme State (Dark / Light)
  const [themeMode, setThemeMode] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('app_theme_mode');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'dark';
  });

  // User Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);

  // Apply Theme Mode
  useEffect(() => {
    const root = document.documentElement;
    if (themeMode === 'light') {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
    localStorage.setItem('app_theme_mode', themeMode);
  }, [themeMode]);

  const toggleTheme = () => {
    const next = themeMode === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
    analytics.logEvent('theme_toggled', { newTheme: next });
  };

  // Check URL params for Stripe checkout redirect or view
  useEffect(() => {
    const unsubscribe = subscribeToAuthChanges((user) => {
      setCurrentUser(user);
    });

    try {
      const activeUser = getCurrentUser();
      if (activeUser) {
        setCurrentUser(activeUser);
      }

      const stored = localStorage.getItem('ai_kids_studio_stories');
      if (stored) {
        setSavedStories(JSON.parse(stored));
      }

      // Stripe Return URL handling
      const urlParams = new URLSearchParams(window.location.search);
      if (urlParams.get('checkout_success') === 'true') {
        const newPlan = (urlParams.get('plan') as PlanType) || 'pro';
        if (activeUser) {
          const updated = updateUserPlan(activeUser.id, newPlan);
          if (updated) setCurrentUser(updated);
        }
        showToast(`🎉 Subscription activated! Welcome to ${newPlan.toUpperCase()} Plan.`);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (err) {
      console.error('Failed to load local story history or user session:', err);
    }

    return () => unsubscribe();
  }, []);

  // Save history helper
  const saveStoryToHistory = (newStory: StoryProject) => {
    try {
      const updated = [newStory, ...savedStories.filter((s) => s.id !== newStory.id)].slice(0, 100);
      setSavedStories(updated);
      localStorage.setItem('ai_kids_studio_stories', JSON.stringify(updated));
    } catch (err) {
      console.error('Failed to save story:', err);
    }
  };

  const handleToggleFavorite = (id: string) => {
    const updated = savedStories.map((s) => (s.id === id ? { ...s, isFavorite: !s.isFavorite } : s));
    setSavedStories(updated);
    localStorage.setItem('ai_kids_studio_stories', JSON.stringify(updated));
    showToast(currentLang === 'ar' ? 'تم تحديث قائمة المفضلة ⭐' : 'Favorites updated ⭐');
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch((err) => console.warn('Clipboard write failed:', err));
    showToast(`${currentLang === 'ar' ? 'تم نسخ' : 'Copied'} ${label}! 📋`);
  };

  const handleGenerateStory = async (
    topic: string,
    language: Language,
    storyLength: StoryLength,
    artStyle: ArtStyle
  ) => {
    // Check network connectivity first
    if (!navigator.onLine) {
      setErrorMessage(
        currentLang === 'ar'
          ? 'لا يوجد اتصال بالإنترنت. يرجى الاتصال بالشبكة لتوليد القصة بالذكاء الاصطناعي.'
          : 'No internet connection. Please reconnect to generate AI content.'
      );
      return;
    }

    // Check usage limits based on user plan
    const userPlan: PlanType = currentUser?.plan || 'free';
    const userGenerations = currentUser?.generationsCount || savedStories.length;

    if (userPlan === 'free' && userGenerations >= 3) {
      showToast(currentLang === 'ar' ? 'لقد وصلت للحد الأقصى للخطة المجانية (3 قصص). ترقى الآن للإنشاء المفتوح!' : 'Free limit reached (3 stories). Upgrade to Pro for unlimited generation!');
      setCurrentView('pricing');
      return;
    }

    if (userPlan === 'pro' && userGenerations >= 50) {
      showToast(currentLang === 'ar' ? 'وصلت للحد الأقصى لخطة Pro (50 قصة). ترقى إلى Premium!' : 'Pro limit reached (50 stories). Upgrade to Premium for unlimited access!');
      setCurrentView('pricing');
      return;
    }

    setIsLoading(true);
    analytics.logEvent('generate_story_started', { topic, language, storyLength, artStyle });

    try {
      const response = await fetch('/api/generate-story', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, language, storyLength, artStyle }),
      });

      const resData = await response.json();

      if (resData.success && resData.data) {
        const storyWithUser = { ...resData.data, userId: currentUser?.id };
        setCurrentStory(storyWithUser);
        saveStoryToHistory(storyWithUser);

        // Auto Save to Firebase Firestore
        saveStoryToFirebase(storyWithUser, currentUser?.id)
          .then((saved) => {
            if (saved) setCurrentStory(saved);
          })
          .catch((err) => console.warn('Firebase auto-save error:', err));

        if (currentUser) {
          const updatedUser = incrementUserGenerations(currentUser.id);
          if (updatedUser) setCurrentUser(updatedUser);
        }

        analytics.logEvent('generate_story_success', { storyId: storyWithUser.id });
        showToast(language === 'ar' ? 'تم إنشاء القصة بجميع المشاهد بنجاح! ✨' : 'Story package generated successfully! ✨');
      } else {
        throw new Error(resData.error || 'Failed to generate story');
      }
    } catch (err: any) {
      console.error('Generation error:', err);
      analytics.logEvent('generate_story_failed', { error: err.message });
      setErrorMessage(
        currentLang === 'ar'
          ? `فشل توليد القصة: ${err.message || 'حدث خطأ غير متوقع'}`
          : `Story generation failed: ${err.message || 'Unexpected server error'}`
      );
      setRetryAction(() => () => handleGenerateStory(topic, language, storyLength, artStyle));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopyFullProject = () => {
    if (!currentStory) return;

    const formatted = `
========================================
STORY TITLE: ${currentStory.storyTitle}
========================================

FULL STORY:
${currentStory.fullStory}

========================================
SCENES (${currentStory.scenes.length} SCENES):
========================================
${currentStory.scenes
  .map(
    (sc) => `
[SCENE ${sc.sceneNumber}]
• Summary: ${sc.sceneDescription}
• Leonardo AI Prompt: ${sc.leonardoPrompt}
• Voiceover Script: "${sc.voiceoverText}"
`
  )
  .join('\n')}

========================================
YOUTUBE METADATA:
========================================
• Title: ${currentStory.youtubeTitle}

• Description:
${currentStory.youtubeDescription}

• Hashtags:
${currentStory.hashtags.join(' ')}

• SEO Keyword Tags:
${currentStory.seoTags.join(', ')}
`.trim();

    navigator.clipboard.writeText(formatted).catch((err) => console.warn('Clipboard write failed:', err));
    setCopiedMaster(true);
    showToast(currentLang === 'ar' ? 'تم نسخ المشروع كاملاً إلى الحافظة! 🚀' : 'Copied complete project package! 🚀');
    setTimeout(() => setCopiedMaster(false), 2500);
  };

  const isAr = currentLang === 'ar';

  if (showSplash) {
    return (
      <SplashScreen
        currentLang={currentLang}
        onFinish={() => {
          setShowSplash(false);
          setCurrentView('home');
        }}
      />
    );
  }

  return (
    <div
      className={`min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-purple-500 selection:text-white flex flex-col justify-between ${
        isAr ? 'rtl' : 'ltr'
      }`}
      dir={isAr ? 'rtl' : 'ltr'}
    >
      <OfflineIndicator isAr={isAr} />

      <div>
        {/* Header Navigation */}
        <Header
          currentLang={currentLang}
          onLanguageChange={(lang) => {
            setCurrentLang(lang);
            if (currentStory && currentStory.language !== lang) {
              showToast(lang === 'ar' ? 'تم تغيير اللغة، يمكنك إعادة توليد القصة بالعربية' : 'Switched language. Generate to produce content in English.');
            }
          }}
          savedStoriesCount={savedStories.length}
          onOpenHistory={() => setIsHistoryOpen(true)}
          currentUser={currentUser}
          onOpenAuth={() => setIsAuthOpen(true)}
          currentView={currentView}
          onNavigate={setCurrentView}
          themeMode={themeMode}
          onToggleTheme={toggleTheme}
        />

        {/* Main View Container */}
        <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-4 pb-12">
          <Suspense fallback={<SkeletonLoader type="story" count={2} />}>
            {/* VIEW ROUTING */}
            {currentView === 'home' && (
              <HomeDashboard
                currentLang={currentLang}
                currentUser={currentUser}
                savedStoriesCount={savedStories.length}
                savedStories={savedStories}
                onNavigate={setCurrentView}
                onOpenAuth={() => setIsAuthOpen(true)}
                onGenerateQuickStory={(prompt, style) => {
                  setCurrentView('studio');
                  handleGenerateStory(prompt, currentLang, 8, style || '3d_pixar');
                }}
                onSelectStory={(story) => {
                  setCurrentStory(story);
                  setCurrentView('studio');
                }}
                showToast={showToast}
              />
            )}

            {currentView === 'projects' && (
              <ProjectsPage
                stories={savedStories}
                currentLang={currentLang}
                onDeleteStory={(id) => {
                  const updated = savedStories.filter((s) => s.id !== id);
                  setSavedStories(updated);
                  localStorage.setItem('ai_kids_studio_stories', JSON.stringify(updated));
                  showToast(isAr ? 'تم حذف القصة بنجاح' : 'Story deleted successfully');
                }}
                onToggleFavorite={handleToggleFavorite}
                onSelectStoryForStudio={(story) => {
                  if (story) setCurrentStory(story);
                  setCurrentView('studio');
                }}
                onUpdateStory={(updatedStory) => {
                  const updatedList = savedStories.map((s) => (s.id === updatedStory.id ? updatedStory : s));
                  setSavedStories(updatedList);
                  localStorage.setItem('ai_kids_studio_stories', JSON.stringify(updatedList));
                }}
                onDuplicateStory={(story) => {
                  const duplicate: StoryProject = {
                    ...story,
                    id: 'story_' + Date.now(),
                    storyTitle: `${story.storyTitle} (${isAr ? 'نسخة' : 'Copy'})`,
                    createdAt: Date.now(),
                    updatedAt: Date.now(),
                  };
                  const updatedList = [duplicate, ...savedStories];
                  setSavedStories(updatedList);
                  localStorage.setItem('ai_kids_studio_stories', JSON.stringify(updatedList));
                  showToast(isAr ? 'تم تكرار القصة بنجاح 📋' : 'Story project duplicated! 📋');
                }}
                onPublishToYouTube={(story) => {
                  setCurrentStory(story);
                  setCurrentView('youtube');
                  showToast(isAr ? 'تم تحويل القصة إلى مركز رفع يوتيوب 🚀' : 'Project sent to YouTube Upload Center 🚀');
                }}
                showToast={showToast}
              />
            )}

            {currentView === 'calendar' && (
              <ContentCalendar
                stories={savedStories}
                currentLang={currentLang}
                showToast={showToast}
                onNavigateToYouTubeStudio={() => setCurrentView('youtube')}
              />
            )}

            {currentView === 'trends' && (
              <AITrendsPage
                currentLang={currentLang}
                showToast={showToast}
                onSelectTrendForStory={(topic) => {
                  setCurrentView('studio');
                  handleGenerateStory(topic, currentLang, 8, '3d_pixar');
                }}
              />
            )}

            {currentView === 'settings' && (
              <SettingsPage
                currentLang={currentLang}
                onLanguageChange={setCurrentLang}
                onNavigate={setCurrentView}
                showToast={showToast}
              />
            )}

            {currentView === 'pricing' && (
              <PricingPage
                currentLang={currentLang}
                currentUser={currentUser}
                onUserChange={setCurrentUser}
                onOpenAuth={() => setIsAuthOpen(true)}
                showToast={showToast}
              />
            )}

            {currentView === 'admin' && (
              <AdminDashboard
                currentLang={currentLang}
                currentUser={currentUser}
                storiesCount={savedStories.length}
                showToast={showToast}
              />
            )}

            {currentView === 'contact' && <ContactPage currentLang={currentLang} showToast={showToast} />}

            {currentView === 'youtube' && (
              <YouTubeStudio
                stories={savedStories}
                currentLang={currentLang}
                showToast={showToast}
                onNavigateToStudio={() => setCurrentView('studio')}
              />
            )}

            {currentView === 'export' && (
              <ExportVideoPage
                currentStory={currentStory}
                savedStories={savedStories}
                currentLang={currentLang}
                showToast={showToast}
                onNavigate={setCurrentView}
              />
            )}

            {currentView === 'privacy' && <LegalPage currentLang={currentLang} defaultTab="privacy" />}
            {currentView === 'terms' && <LegalPage currentLang={currentLang} defaultTab="terms" />}
          </Suspense>

          {/* STUDIO VIEW */}
          {currentView === 'studio' && (
            <div className="max-w-4xl mx-auto space-y-8">
              {/* Plan Banner Indicator */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl bg-slate-900 border border-slate-800 text-xs text-slate-300">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-amber-400" />
                  <span>
                    {isAr ? 'خطتك الحالية: ' : 'Active Subscription: '}
                    <strong className="text-white uppercase font-black">{currentUser?.plan || 'FREE'}</strong>
                  </span>
                </div>
                <button
                  onClick={() => setCurrentView('pricing')}
                  className="text-purple-400 hover:underline font-bold"
                >
                  {isAr ? 'ترقية الخطة 🚀' : 'Upgrade Plan 🚀'}
                </button>
              </div>

              {/* Story Generator Form Section */}
              <TopicForm
                onGenerate={handleGenerateStory}
                isLoading={isLoading}
                currentLang={currentLang}
                onLanguageChange={setCurrentLang}
              />

              {/* Story Output Display */}
              {currentStory && (
                <div className="space-y-8 animate-fade-in pt-2">
                  {/* Master Action Header & Story Overview */}
                  <div className="bg-slate-900/90 border border-purple-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-purple-950/30 relative overflow-hidden backdrop-blur-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="bg-purple-500/20 text-purple-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-purple-500/30">
                            {currentStory.storyLength} {isAr ? 'مشاهد' : 'Scenes'} ({currentStory.language.toUpperCase()})
                          </span>
                          <span className="bg-amber-500/20 text-amber-300 text-xs font-bold px-2.5 py-0.5 rounded-full border border-amber-500/30">
                            {currentStory.artStyle.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black text-white dir-auto">
                          {currentStory.storyTitle}
                        </h2>
                      </div>

                      <div className="flex items-center gap-2 flex-wrap">
                        {/* Download PDF */}
                        <button
                          onClick={() => downloadAsPDF(currentStory)}
                          className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95"
                        >
                          <FileText className="w-3.5 h-3.5 text-purple-400" />
                          <span>PDF</span>
                        </button>

                        {/* Download DOCX */}
                        <button
                          onClick={() => downloadAsDOCX(currentStory)}
                          className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95"
                        >
                          <FileText className="w-3.5 h-3.5 text-blue-400" />
                          <span>DOCX</span>
                        </button>

                        {/* Download TXT */}
                        <button
                          onClick={() => downloadAsText(currentStory)}
                          className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all active:scale-95"
                        >
                          <Download className="w-3.5 h-3.5 text-emerald-400" />
                          <span>TXT</span>
                        </button>

                        {/* Master Copy All Button */}
                        <button
                          onClick={handleCopyFullProject}
                          className={`py-2.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg active:scale-95 ${
                            copiedMaster
                              ? 'bg-emerald-600 text-white shadow-emerald-950/40'
                              : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white shadow-purple-950/60'
                          }`}
                        >
                          {copiedMaster ? (
                            <>
                              <Check className="w-4 h-4" />
                              <span>{isAr ? 'تم نسخ الكل' : 'Copied!'}</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-4 h-4 text-amber-300" />
                              <span>{isAr ? 'نسخ الحزمة كاملة' : 'Copy Full Package'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* Full Story Narrative Box */}
                    <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                          <BookOpen className="w-4 h-4 text-amber-400" />
                          <span>{isAr ? 'القصة الكاملة (Full Narrative):' : 'Full Story Text:'}</span>
                        </span>
                        <button
                          onClick={() => handleCopyText(currentStory.fullStory, isAr ? 'القصة الكاملة' : 'Full Story')}
                          className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-xl border border-slate-700 transition-all flex items-center gap-1 active:scale-95"
                        >
                          <Copy className="w-3.5 h-3.5 text-purple-400" />
                          <span>{isAr ? 'نسخ القصة' : 'Copy Story'}</span>
                        </button>
                      </div>
                      <p className="text-sm sm:text-base text-slate-200 leading-relaxed dir-auto select-all bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 whitespace-pre-line">
                        {currentStory.fullStory}
                      </p>
                    </div>
                  </div>

                  {/* Scenes Section Header */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-2">
                      <span className="p-2 rounded-2xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
                        <Layers className="w-5 h-5" />
                      </span>
                      <div>
                        <h3 className="text-lg font-bold text-white">
                          {isAr ? `مشاهد القصة (المشهد 1 إلى المشهد ${currentStory.scenes.length})` : `Story Scenes (Scene 1 to Scene ${currentStory.scenes.length})`}
                        </h3>
                        <p className="text-xs text-slate-400">
                          {isAr ? 'يتضمن كل مشهد: الوصف، مطالبة Leonardo AI، ونص التعليق الصوتي' : 'Each scene includes description, Leonardo AI image prompt & voiceover script'}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Render Scene Cards */}
                  <div className="space-y-4">
                    {currentStory.scenes.map((scene) => (
                      <SceneCard
                        key={scene.sceneNumber}
                        scene={scene}
                        language={currentStory.language}
                        onCopy={handleCopyText}
                      />
                    ))}
                  </div>

                  {/* YouTube SEO Metadata Section */}
                  <YouTubeMetadata
                    youtubeTitle={currentStory.youtubeTitle}
                    youtubeDescription={currentStory.youtubeDescription}
                    hashtags={currentStory.hashtags}
                    seoTags={currentStory.seoTags}
                    language={currentStory.language}
                    onCopy={handleCopyText}
                  />
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* AdMob Banner for Free Users */}
      <AdMobBanner
        currentUser={currentUser}
        currentLang={currentLang}
        onNavigateToPricing={() => setCurrentView('pricing')}
      />

      {/* Footer */}
      <Footer currentLang={currentLang} onNavigate={setCurrentView} />

      {/* History Drawer */}
      <HistoryDrawer
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        stories={savedStories}
        onSelectStory={(story) => {
          setCurrentStory(story);
          setCurrentLang(story.language);
          setCurrentView('studio');
          showToast(isAr ? 'تم تحميل القصة' : 'Loaded story project');
        }}
        onClearHistory={() => {
          setSavedStories([]);
          localStorage.removeItem('ai_kids_studio_stories');
          showToast(isAr ? 'تم مسح السجل' : 'Cleared history');
        }}
        onDeleteStory={(id) => {
          const updated = savedStories.filter((s) => s.id !== id);
          setSavedStories(updated);
          localStorage.setItem('ai_kids_studio_stories', JSON.stringify(updated));
          showToast(isAr ? 'تم الحذف' : 'Deleted story');
        }}
        currentLang={currentLang}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        currentUser={currentUser}
        onUserChange={(user) => {
          setCurrentUser(user);
          if (user) {
            showToast(currentLang === 'ar' ? `مرحباً بك ${user.name}` : `Welcome, ${user.name}!`);
          } else {
            showToast(currentLang === 'ar' ? 'تم تسجيل الخروج' : 'Logged out.');
          }
        }}
        currentLang={currentLang}
        createdStoriesCount={savedStories.length}
      />

      {/* Professional Error Modal */}
      <ErrorModal
        isOpen={!!errorMessage}
        message={errorMessage || ''}
        onClose={() => setErrorMessage(null)}
        onRetry={retryAction}
        isAr={isAr}
      />

      {/* Toast Feedback */}
      <Toast message={toastMessage} />
    </div>
  );
}

export default App;

