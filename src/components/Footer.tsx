import React from 'react';
import { Sparkles, Wand2, Shield, Heart } from 'lucide-react';
import { Language, PageView } from '../types';

interface FooterProps {
  currentLang: Language;
  onNavigate: (view: PageView) => void;
}

export const Footer: React.FC<FooterProps> = ({ currentLang, onNavigate }) => {
  const isAr = currentLang === 'ar';

  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-10 px-4 sm:px-6 text-slate-400 text-xs">
      <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
        {/* Brand Column */}
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-xl bg-purple-600 flex items-center justify-center text-white font-bold">
              <Wand2 className="w-4 h-4" />
            </div>
            <span className="text-base font-black text-white">AI Kids Studio</span>
          </div>
          <p className="text-slate-400 leading-relaxed text-[11px]">
            {isAr
              ? 'المنصة السحابية المتقدمة لإنتاج وتصميم قصص الأطفال الكرتونية بالذكاء الاصطناعي مع برومبتات Leonardo AI وحزم يوتيوب.'
              : 'The leading SaaS platform for generating multi-scene animated kids stories, Leonardo AI art prompts, and YouTube SEO packages.'}
          </p>
        </div>

        {/* Quick Links */}
        <div className="space-y-2">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider">{isAr ? 'المنتج والاستوديو' : 'Product & Studio'}</h4>
          <ul className="space-y-1.5 text-[11px]">
            <li>
              <button onClick={() => onNavigate('home')} className="hover:text-purple-300 transition-colors">
                {isAr ? 'الصفحة الرئيسية' : 'Home Landing'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('studio')} className="hover:text-purple-300 transition-colors">
                {isAr ? 'استوديو توليد القصص' : 'AI Story Generator'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('projects')} className="hover:text-purple-300 transition-colors">
                {isAr ? 'مكتبة مشاريعي' : 'My Saved Projects'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('pricing')} className="hover:text-purple-300 transition-colors">
                {isAr ? 'الخطط والأسعار' : 'Subscription Plans'}
              </button>
            </li>
          </ul>
        </div>

        {/* Support & Legal */}
        <div className="space-y-2">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider">{isAr ? 'الدعم والشروط' : 'Support & Legal'}</h4>
          <ul className="space-y-1.5 text-[11px]">
            <li>
              <button onClick={() => onNavigate('contact')} className="hover:text-purple-300 transition-colors">
                {isAr ? 'مركز الدعم الفني' : 'Contact Support'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('privacy')} className="hover:text-purple-300 transition-colors">
                {isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}
              </button>
            </li>
            <li>
              <button onClick={() => onNavigate('terms')} className="hover:text-purple-300 transition-colors">
                {isAr ? 'شروط الاستخدام' : 'Terms of Service'}
              </button>
            </li>
          </ul>
        </div>

        {/* Security & Copyright */}
        <div className="space-y-2">
          <h4 className="text-white font-bold text-xs uppercase tracking-wider">{isAr ? 'الأمان والجودة' : 'Platform Security'}</h4>
          <p className="text-[11px] text-slate-400">
            {isAr
              ? 'معاملات مالية آمنة ومشفرة بواسطة Stripe و Google AI.'
              : 'End-to-end encrypted user authentication and Stripe payment integration.'}
          </p>
          <p className="text-[10px] text-slate-500 pt-3">
            © 2026 AI Kids Content Studio. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};
