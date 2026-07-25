import React, { useState } from 'react';
import { Youtube, Copy, Check, Hash, Tag, FileText, Share2 } from 'lucide-react';
import { Language } from '../types';

interface YouTubeMetadataProps {
  youtubeTitle: string;
  youtubeDescription: string;
  hashtags: string[];
  seoTags: string[];
  language: Language;
  onCopy: (text: string, label: string) => void;
}

export const YouTubeMetadata: React.FC<YouTubeMetadataProps> = ({
  youtubeTitle,
  youtubeDescription,
  hashtags,
  seoTags,
  language,
  onCopy,
}) => {
  const [copiedTitle, setCopiedTitle] = useState(false);
  const [copiedDesc, setCopiedDesc] = useState(false);
  const [copiedHashtags, setCopiedHashtags] = useState(false);
  const [copiedSeo, setCopiedSeo] = useState(false);

  const isAr = language === 'ar';

  const handleCopyTitle = () => {
    onCopy(youtubeTitle, isAr ? 'عنوان يوتيوب' : 'YouTube Title');
    setCopiedTitle(true);
    setTimeout(() => setCopiedTitle(false), 2000);
  };

  const handleCopyDesc = () => {
    onCopy(youtubeDescription, isAr ? 'وصف يوتيوب' : 'YouTube Description');
    setCopiedDesc(true);
    setTimeout(() => setCopiedDesc(false), 2000);
  };

  const handleCopyHashtags = () => {
    const text = hashtags.join(' ');
    onCopy(text, isAr ? 'هاشتاقات يوتيوب الـ 20' : '20 YouTube Hashtags');
    setCopiedHashtags(true);
    setTimeout(() => setCopiedHashtags(false), 2000);
  };

  const handleCopySeo = () => {
    const text = seoTags.join(', ');
    onCopy(text, isAr ? 'كلمات سيو يوتيوب الـ 20' : '20 SEO Tags');
    setCopiedSeo(true);
    setTimeout(() => setCopiedSeo(false), 2000);
  };

  return (
    <div className="bg-slate-900/90 border border-red-500/30 rounded-3xl p-4 sm:p-6 space-y-5 shadow-2xl shadow-red-950/20 backdrop-blur-xl">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-red-600/20 border border-red-500/40 flex items-center justify-center text-red-500 shadow-inner">
            <Youtube className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <span>{isAr ? 'بيانات النشر على يوتيوب (YouTube SEO)' : 'YouTube Publishing & SEO Metadata'}</span>
            </h3>
            <p className="text-xs text-slate-400">
              {isAr ? 'عناوين ووصف وهاشتاقات محسنة لمحركات البحث لمساعدتك في زيادة المشاهدات' : 'Optimized title, description, 20 hashtags, and 20 SEO tags for maximum reach'}
            </p>
          </div>
        </div>
      </div>

      {/* YouTube Title */}
      <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
            <Youtube className="w-3.5 h-3.5" />
            <span>{isAr ? 'عنوان مقطع اليوتيوب:' : 'YouTube Title:'}</span>
          </span>
          <button
            onClick={handleCopyTitle}
            className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 ${
              copiedTitle
                ? 'bg-emerald-600 text-white'
                : 'bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30'
            }`}
          >
            {copiedTitle ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedTitle ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ العنوان' : 'Copy Title')}</span>
          </button>
        </div>
        <p className="text-sm font-semibold text-slate-100 bg-slate-900/90 p-3 rounded-xl border border-slate-800 dir-auto select-all">
          {youtubeTitle}
        </p>
      </div>

      {/* YouTube Description */}
      <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-purple-400" />
            <span>{isAr ? 'وصف مقطع اليوتيوب:' : 'YouTube Description:'}</span>
          </span>
          <button
            onClick={handleCopyDesc}
            className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 ${
              copiedDesc
                ? 'bg-emerald-600 text-white'
                : 'bg-purple-500/15 hover:bg-purple-500/25 text-purple-300 border border-purple-500/30'
            }`}
          >
            {copiedDesc ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedDesc ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الوصف' : 'Copy Description')}</span>
          </button>
        </div>
        <pre className="text-xs text-slate-300 font-sans whitespace-pre-wrap bg-slate-900/90 p-3 rounded-xl border border-slate-800 leading-relaxed dir-auto select-all">
          {youtubeDescription}
        </pre>
      </div>

      {/* 20 Hashtags */}
      <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Hash className="w-4 h-4 text-pink-400" />
            <span className="text-xs font-bold text-pink-300">
              {isAr ? 'الهاشتاقات الـ 20 (20 Hashtags):' : '20 Hashtags:'}
            </span>
            <span className="text-[10px] bg-pink-500/10 text-pink-400 px-2 py-0.5 rounded-full border border-pink-500/20 font-mono">
              {hashtags.length}
            </span>
          </div>
          <button
            onClick={handleCopyHashtags}
            className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 ${
              copiedHashtags
                ? 'bg-emerald-600 text-white'
                : 'bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30'
            }`}
          >
            {copiedHashtags ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedHashtags ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الـ 20 هاشتاق' : 'Copy All 20 Hashtags')}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
          {hashtags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => onCopy(tag, tag)}
              className="text-xs bg-pink-950/40 hover:bg-pink-900/60 text-pink-300 border border-pink-500/30 px-2.5 py-1 rounded-lg transition-all active:scale-95 flex items-center gap-1 font-mono"
              title="Click to copy individual tag"
            >
              <span>{tag.startsWith('#') ? tag : `#${tag}`}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 20 SEO Keyword Tags */}
      <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Tag className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-bold text-amber-300">
              {isAr ? 'كلمات السيو المفتاحية الـ 20 (20 SEO Tags):' : '20 SEO Keyword Tags:'}
            </span>
            <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full border border-amber-500/20 font-mono">
              {seoTags.length}
            </span>
          </div>
          <button
            onClick={handleCopySeo}
            className={`px-3 py-1 rounded-xl text-xs font-semibold flex items-center gap-1 transition-all active:scale-95 ${
              copiedSeo
                ? 'bg-emerald-600 text-white'
                : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30'
            }`}
          >
            {copiedSeo ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copiedSeo ? (isAr ? 'تم النسخ' : 'Copied') : (isAr ? 'نسخ الـ 20 كلمة سيو' : 'Copy All 20 SEO Tags')}</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto p-1">
          {seoTags.map((tag, idx) => (
            <button
              key={idx}
              onClick={() => onCopy(tag, tag)}
              className="text-xs bg-amber-950/40 hover:bg-amber-900/60 text-amber-300 border border-amber-500/30 px-2.5 py-1 rounded-lg transition-all active:scale-95 flex items-center gap-1"
              title="Click to copy keyword tag"
            >
              <span>{tag}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
