import React, { useState } from 'react';
import { Sparkles, Wand2, History, Languages, User as UserIcon, Home, FolderOpen, Zap, Shield, Mail, Menu, X, Youtube, Calendar, TrendingUp, Settings, Sun, Moon } from 'lucide-react';
import { Language, User, PageView } from '../types';

interface HeaderProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  savedStoriesCount: number;
  onOpenHistory: () => void;
  currentUser: User | null;
  onOpenAuth: () => void;
  currentView: PageView;
  onNavigate: (view: PageView) => void;
  themeMode?: 'dark' | 'light';
  onToggleTheme?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentLang,
  onLanguageChange,
  savedStoriesCount,
  onOpenHistory,
  currentUser,
  onOpenAuth,
  currentView,
  onNavigate,
  themeMode = 'dark',
  onToggleTheme,
}) => {
  const isAr = currentLang === 'ar';
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems: { id: PageView; label: { en: string; ar: string }; icon: React.ReactNode; adminOnly?: boolean }[] = [
    { id: 'home', label: { en: 'Home', ar: 'الرئيسية' }, icon: <Home className="w-3.5 h-3.5" /> },
    { id: 'studio', label: { en: 'AI Studio', ar: 'الاستوديو' }, icon: <Wand2 className="w-3.5 h-3.5" /> },
    { id: 'export', label: { en: 'Export Video', ar: 'تصدير الفيديو' }, icon: <Zap className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'projects', label: { en: 'My Projects', ar: 'مشاريعي' }, icon: <FolderOpen className="w-3.5 h-3.5" /> },
    { id: 'calendar', label: { en: 'Calendar', ar: 'الجدول' }, icon: <Calendar className="w-3.5 h-3.5 text-pink-400" /> },
    { id: 'trends', label: { en: 'Trends', ar: 'اتجاهات' }, icon: <TrendingUp className="w-3.5 h-3.5 text-cyan-400 animate-pulse" /> },
    { id: 'youtube', label: { en: 'YouTube', ar: 'يوتيوب' }, icon: <Youtube className="w-3.5 h-3.5 text-red-500" /> },
    { id: 'settings', label: { en: 'Settings', ar: 'الإعدادات' }, icon: <Settings className="w-3.5 h-3.5 text-purple-400" /> },
    { id: 'pricing', label: { en: 'Pricing', ar: 'الأسعار' }, icon: <Zap className="w-3.5 h-3.5 text-amber-400" /> },
    { id: 'contact', label: { en: 'Support', ar: 'الدعم' }, icon: <Mail className="w-3.5 h-3.5" /> },
    { id: 'admin', label: { en: 'Admin', ar: 'الإدارة' }, icon: <Shield className="w-3.5 h-3.5 text-emerald-400" />, adminOnly: true },
  ];

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 dark:bg-slate-950/95 light:bg-white/95 backdrop-blur-md border-b border-purple-500/20 px-4 py-3 sm:px-6">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-0.5 shadow-lg shadow-purple-500/25 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
              <Wand2 className="w-4 h-4 text-amber-400 group-hover:rotate-12 transition-transform" />
            </div>
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-black bg-gradient-to-r from-purple-400 via-pink-300 to-amber-300 bg-clip-text text-transparent flex items-center gap-1 leading-tight">
              AI Kids Studio
              <Sparkles className="w-3.5 h-3.5 text-amber-400 inline" />
            </h1>
            <p className="text-[10px] text-slate-400 font-medium">
              {isAr ? 'منصة صناعة قصص الأطفال' : 'SaaS Content Engine'}
            </p>
          </div>
        </div>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-1 bg-slate-950/80 dark:bg-slate-900/80 light:bg-slate-100 border border-slate-800 dark:border-slate-800 light:border-slate-200 p-1 rounded-2xl">
          {navItems
            .filter((item) => !item.adminOnly || (item.adminOnly && currentUser?.isAdmin))
            .map((item) => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  currentView === item.id
                    ? 'bg-purple-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {item.icon}
                <span>{item.label[currentLang]}</span>
              </button>
            ))}
        </nav>

        {/* Action Controls */}
        <div className="flex items-center gap-2">
          {/* Theme Toggle Button */}
          {onToggleTheme && (
            <button
              onClick={onToggleTheme}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-amber-400 transition-all active:scale-95"
              title={themeMode === 'dark' ? 'Switch to Light Theme' : 'Switch to Dark Theme'}
              aria-label="Toggle Theme"
            >
              {themeMode === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-purple-400" />}
            </button>
          )}

          {/* Language Toggle */}
          <button
            onClick={() => onLanguageChange(currentLang === 'en' ? 'ar' : 'en')}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-purple-300 transition-all active:scale-95"
            title="Switch Language"
          >
            <Languages className="w-3.5 h-3.5 text-pink-400" />
            <span className="hidden sm:inline">{currentLang === 'en' ? 'العربية' : 'English'}</span>
          </button>

          {/* History Drawer */}
          <button
            onClick={onOpenHistory}
            className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-all active:scale-95"
            title="History"
          >
            <History className="w-4 h-4 text-purple-400" />
            {savedStoriesCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-gradient-to-r from-pink-500 to-amber-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center shadow-md">
                {savedStoriesCount}
              </span>
            )}
          </button>

          {/* User Auth Button */}
          {currentUser ? (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-purple-950/90 hover:bg-purple-900/90 border border-purple-500/40 transition-all active:scale-95"
            >
              <img
                src={currentUser.avatarUrl || `https://api.dicebear.com/7.x/bottts/svg?seed=${currentUser.email}`}
                alt={currentUser.name}
                className="w-6 h-6 rounded-lg bg-slate-900 border border-purple-400 object-cover"
              />
              <span className="text-xs font-bold text-purple-200 max-w-[80px] truncate hidden sm:inline">
                {currentUser.name.split(' ')[0]}
              </span>
              <span
                className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-md ${
                  currentUser.plan === 'premium'
                    ? 'bg-amber-400 text-slate-950'
                    : currentUser.plan === 'pro'
                    ? 'bg-purple-500 text-white'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {currentUser.plan || 'FREE'}
              </span>
            </button>
          ) : (
            <button
              onClick={onOpenAuth}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold transition-all active:scale-95 shadow-md shadow-purple-950/40"
            >
              <UserIcon className="w-3.5 h-3.5" />
              <span>{isAr ? 'دخول' : 'Sign In'}</span>
            </button>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1.5 rounded-xl bg-slate-800 text-slate-300"
            aria-label="Toggle Navigation Menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden pt-3 border-t border-slate-800 mt-2 space-y-1 animate-fade-in">
          {navItems
            .filter((item) => !item.adminOnly || (item.adminOnly && currentUser?.isAdmin))
            .map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  onNavigate(item.id);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  currentView === item.id ? 'bg-purple-600 text-white' : 'text-slate-300 hover:bg-slate-800'
                }`}
              >
                {item.icon}
                <span>{item.label[currentLang]}</span>
              </button>
            ))}
        </div>
      )}
    </header>
  );
};

