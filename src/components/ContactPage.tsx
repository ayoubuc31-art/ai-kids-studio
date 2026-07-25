import React, { useState } from 'react';
import { Mail, MessageSquare, Send, CheckCircle2, Clock, ShieldCheck, Sparkles } from 'lucide-react';
import { Language } from '../types';

interface ContactPageProps {
  currentLang: Language;
  showToast: (msg: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({ currentLang, showToast }) => {
  const isAr = currentLang === 'ar';
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('general');
  const [message, setMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      showToast(isAr ? 'يرجى ملء جميع الحقول المطلوبة' : 'Please complete all required fields.');
      return;
    }

    setIsSubmitted(true);
    showToast(isAr ? 'تم إرسال رسالتك بنجاح! سنتواصل معك قريباً 📩' : 'Message sent successfully! We will get back to you shortly. 📩');
  };

  return (
    <div className="space-y-8 py-6 animate-fade-in text-slate-100 max-w-4xl mx-auto">
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-purple-950/80 border border-purple-500/30 text-purple-300 text-xs font-bold">
          <Mail className="w-3.5 h-3.5 text-purple-400" />
          <span>{isAr ? 'مركز الدعم والتواصل' : 'Contact Support & Inquiries'}</span>
        </div>
        <h1 className="text-3xl font-black text-white">{isAr ? 'كيف يمكننا مساعدتك اليوم؟' : 'Get in Touch with Our Team'}</h1>
        <p className="text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
          {isAr
            ? 'لديك استفسار حول خطط الأسعار أو واجهة البرمجة أو واجهتك مشكلة؟ فريق الدعم متواجد 24/7 لمساعدتك.'
            : 'Have questions about plans, custom integrations, or story production? We are here to help 24/7.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Info Sidebar */}
        <div className="md:col-span-5 bg-slate-900 border border-slate-800 p-6 rounded-3xl space-y-6 flex flex-col justify-between shadow-xl">
          <div className="space-y-5">
            <h3 className="text-lg font-black text-white">{isAr ? 'معلومات الدعم الفني' : 'Direct Assistance'}</h3>

            <div className="space-y-4 text-xs">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-purple-950 text-purple-400 shrink-0">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-200">{isAr ? 'زمن الاستجابة' : 'Response Time'}</p>
                  <p className="text-slate-400">{isAr ? 'أقل من ساعتين لجميع المشتركين' : 'Under 2 hours guaranteed for Pro users'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="p-2 rounded-xl bg-emerald-950 text-emerald-400 shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-bold text-slate-200">{isAr ? 'الخصوصية والأمان' : 'Data Privacy Guarantee'}</p>
                  <p className="text-slate-400">{isAr ? 'كافة بياناتك وحساباتك محمية بأعلى المعايير' : 'Your story content remains 100% private and protected'}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-purple-950/40 border border-purple-500/20 text-xs text-purple-200 font-mono">
            Email: support@aikidsstudio.com
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-7 bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-xl">
          {isSubmitted ? (
            <div className="text-center py-12 space-y-4">
              <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
              <h3 className="text-xl font-bold text-white">{isAr ? 'شكراً لتواصلك معنا!' : 'Thank You for Reaching Out!'}</h3>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                {isAr ? 'تم استلام رسالتك وسيقوم أحد ممثلي فريق الدعم بالرد على بريدك الإلكتروني في أقرب وقت.' : 'Your message has been received. Our support team will reply to your email shortly.'}
              </p>
              <button
                onClick={() => setIsSubmitted(false)}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-bold hover:bg-slate-700"
              >
                {isAr ? 'إرسال رسالة أخرى' : 'Send Another Message'}
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{isAr ? 'الاسم الكامل:' : 'Full Name:'}</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isAr ? 'أدخل اسمك...' : 'Enter your name...'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{isAr ? 'البريد الإلكتروني:' : 'Email Address:'}</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{isAr ? 'موضوع الاستفسار:' : 'Subject:'}</label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-purple-400"
                >
                  <option value="general">{isAr ? 'استفسار عام' : 'General Question'}</option>
                  <option value="billing">{isAr ? 'الاشتراكات والأسعار' : 'Billing & Subscription'}</option>
                  <option value="technical">{isAr ? 'مشكلة تقنية في توليد القصص' : 'Technical / Story Generation'}</option>
                  <option value="enterprise">{isAr ? 'طلبات خاصة واستوديوهات' : 'Enterprise Studio Inquiries'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">{isAr ? 'نص الرسالة:' : 'Message:'}</label>
                <textarea
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={isAr ? 'اكتب تفاصيل استفسارك هنا...' : 'Describe your message or feedback here...'}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-400"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-lg active:scale-[0.98]"
              >
                <Send className="w-4 h-4" />
                <span>{isAr ? 'إرسال الرسالة الآن' : 'Send Message'}</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
