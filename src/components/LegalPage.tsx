import React, { useState } from 'react';
import { ShieldCheck, FileText } from 'lucide-react';
import { Language } from '../types';

interface LegalPageProps {
  currentLang: Language;
  defaultTab?: 'privacy' | 'terms';
}

export const LegalPage: React.FC<LegalPageProps> = ({ currentLang, defaultTab = 'privacy' }) => {
  const isAr = currentLang === 'ar';
  const [activeTab, setActiveTab] = useState<'privacy' | 'terms'>(defaultTab);

  return (
    <div className="space-y-6 py-6 animate-fade-in text-slate-100 max-w-4xl mx-auto">
      {/* Tab Selector */}
      <div className="flex items-center justify-center gap-2 bg-slate-900 border border-slate-800 p-1.5 rounded-2xl w-fit mx-auto">
        <button
          onClick={() => setActiveTab('privacy')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'privacy' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{isAr ? 'سياسة الخصوصية' : 'Privacy Policy'}</span>
        </button>

        <button
          onClick={() => setActiveTab('terms')}
          className={`px-5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            activeTab === 'terms' ? 'bg-purple-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>{isAr ? 'شروط الخدمة والاستخدام' : 'Terms of Service'}</span>
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl leading-relaxed text-xs sm:text-sm text-slate-300">
        {activeTab === 'privacy' ? (
          <div className="space-y-4">
            <h1 className="text-2xl font-black text-white border-b border-slate-800 pb-3">
              {isAr ? 'سياسة الخصوصية وحماية البيانات' : 'Privacy Policy'}
            </h1>
            <p>Last updated: July 2026</p>

            <h3 className="text-base font-bold text-white pt-2">1. Information We Collect</h3>
            <p>
              We collect user account details (name, email address, password hashes), generation preferences, and saved story projects solely for enabling content generation, storage, and synchronization across devices.
            </p>

            <h3 className="text-base font-bold text-white pt-2">2. How We Use Artificial Intelligence</h3>
            <p>
              When generating stories, scene descriptions, and prompts, prompt text is transmitted securely to Gemini API models. No personal user credentials or billing information are ever transmitted to third-party AI models.
            </p>

            <h3 className="text-base font-bold text-white pt-2">3. Payment & Billing Security</h3>
            <p>
              Payment processing for Pro and Premium subscriptions is handled securely by Stripe. We do not store credit card credentials on our servers.
            </p>

            <h3 className="text-base font-bold text-white pt-2">4. Data Retention & Deletion</h3>
            <p>
              Users can delete any saved project or request complete account deletion at any time directly through their account settings or support team contact.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            <h1 className="text-2xl font-black text-white border-b border-slate-800 pb-3">
              {isAr ? 'شروط وأحكام الاستخدام' : 'Terms of Service'}
            </h1>
            <p>Last updated: July 2026</p>

            <h3 className="text-base font-bold text-white pt-2">1. Ownership & Content Rights</h3>
            <p>
              All story texts, scripts, and image prompts generated under active Pro or Premium accounts are licensed for full commercial use, including YouTube monetization, publishing, and merchandise.
            </p>

            <h3 className="text-base font-bold text-white pt-2">2. Acceptable Use Policy</h3>
            <p>
              You agree not to use the platform to generate illegal, hateful, sexually explicit, or unsafe content aimed at children.
            </p>

            <h3 className="text-base font-bold text-white pt-2">3. Subscriptions & Cancellations</h3>
            <p>
              Subscriptions automatically renew monthly or annually based on selected billing cycle. You may cancel at any time to prevent future billing cycles.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
