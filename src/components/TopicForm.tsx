import React, { useState } from 'react';
import { Sparkles, Wand2, Lightbulb, Check, Clapperboard, Palette, Globe, Layers } from 'lucide-react';
import { Language, StoryLength, ArtStyle } from '../types';

interface TopicFormProps {
  onGenerate: (topic: string, language: Language, storyLength: StoryLength, artStyle: ArtStyle) => void;
  isLoading: boolean;
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
}

const SAMPLE_IDEAS = {
  en: [
    '🐱 A brave kitten that travels to space in a cardboard rocket',
    '🌳 The magic treehouse that grants wishes to kind children',
    '🤖 A friendly little robot who wanted to learn how to paint',
    '🐉 The tiny dragon who was afraid of the dark',
    '🌊 An underwater adventure with a dolphin and a lost kingdom',
    '🚀 A magical flying carpet that delivers smiles across the world'
  ],
  ar: [
    '🐱 قط شجاع يسافر إلى الفضاء في صاروخ من الكرتون',
    '🌳 شجرة الأحلام السحرية التي تحقق أمنيات الأطفال الطيبين',
    '🤖 روبوت صغير ولطيف يرغب في تعلم رسم أجمل اللوحات',
    '🐉 التنين الصغير الذي كان يخاف من الظلام ويتعلم الشجاعة',
    '🌊 مغامرة تحت الماء مع دلفين لطيف في مدينة المرجان السحرية',
    '🚀 بساط الريح السحري الذي ينشر الفرح والابتسامات حول العالم'
  ]
};

const ART_STYLES: { id: ArtStyle; name: { en: string; ar: string }; desc: string; icon: string }[] = [
  { id: '3d_pixar', name: { en: 'Pixar 3D', ar: 'بيكسار 3D' }, desc: 'Vibrant 3D animated character design', icon: '🎨' },
  { id: 'disney_magical', name: { en: 'Disney', ar: 'ديزني السحري' }, desc: 'Glowing fairytale lighting & depth', icon: '🏰' },
  { id: '2d_anime', name: { en: 'Anime', ar: 'أنمي' }, desc: 'Soft whimsical digital anime style', icon: '✨' },
  { id: 'studio_ghibli', name: { en: 'Ghibli', ar: 'ستوديو جيبلي' }, desc: 'Enchanting hand-drawn aesthetic', icon: '🌸' },
  { id: 'realistic_cinematic', name: { en: 'Realistic', ar: 'واقعي سينمائي' }, desc: 'Photorealistic lighting & 8K detail', icon: '🎬' },
  { id: 'cartoon_network', name: { en: 'Cartoon', ar: 'كرتون' }, desc: 'Bold outlines & dynamic colors', icon: '📺' },
  { id: 'claymation', name: { en: '3D Claymation', ar: 'صلصال 3D' }, desc: 'Handcrafted stop-motion clay feel', icon: '🧸' },
  { id: 'storybook', name: { en: 'Picturebook', ar: 'كتاب مصور' }, desc: 'Gentle fairytale textures', icon: '📖' },
];

const STORY_TEMPLATES = [
  { id: 'space', icon: '🚀', label: { en: 'Space & Astronomy', ar: 'الفضاء والفلك' }, prompt: 'A thrilling journey across the solar system discovering glowing alien planets and friendly space buddies.' },
  { id: 'dino', icon: '🦕', label: { en: 'Dinosaur Kingdom', ar: 'مملكة الديناصورات' }, prompt: 'A gentle young baby T-Rex learning how to make friends with giant herbivore dinosaurs in a lost jungle.' },
  { id: 'ocean', icon: '🌊', label: { en: 'Underwater Quest', ar: 'مغامرة المحيط السحرية' }, prompt: 'An underwater adventure with a cheerful dolphin exploring sunken treasure and glowing coral reefs.' },
  { id: 'magic', icon: '🪄', label: { en: 'Wizard Academy', ar: 'أكاديمية السحر والشعوذة' }, prompt: 'A young apprentice wizard learning spellcasting and discovering a talking magical owl.' },
  { id: 'animal', icon: '🦊', label: { en: 'Forest Animals', ar: 'حيوانات الغابة السحرية' }, prompt: 'A wise little fox helping forest creatures solve mysteries and build a cozy woodland village.' },
];

export const TopicForm: React.FC<TopicFormProps> = ({
  onGenerate,
  isLoading,
  currentLang,
  onLanguageChange,
}) => {
  const [topic, setTopic] = useState('');
  const [storyLength, setStoryLength] = useState<StoryLength>(8);
  const [artStyle, setArtStyle] = useState<ArtStyle>('3d_pixar');

  const isAr = currentLang === 'ar';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || isLoading) return;
    onGenerate(topic.trim(), currentLang, storyLength, artStyle);
  };

  const selectIdea = (ideaText: string) => {
    // Strip emoji prefix for clean topic input
    const cleanTopic = ideaText.replace(/^[\u{1F300}-\u{1F9FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]\s*/u, '');
    setTopic(cleanTopic);
  };

  return (
    <div className="bg-slate-900/90 border border-purple-500/25 rounded-3xl p-4 sm:p-6 shadow-2xl shadow-purple-950/40 relative overflow-hidden backdrop-blur-xl">
      {/* Decorative background glow */}
      <div className="absolute -top-20 -right-20 w-56 h-56 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 -left-20 w-56 h-56 bg-pink-600/15 rounded-full blur-3xl pointer-events-none" />

      <form onSubmit={handleSubmit} className="space-y-5 relative z-10">
        {/* Title Badge */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-2xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
              <Clapperboard className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-white">
                {isAr ? 'إنشاء قصة أطفال جديدة' : 'Create New Kids Story'}
              </h2>
              <p className="text-xs text-slate-400">
                {isAr ? 'أدخل فكرة القصة وسيقوم الذكاء الاصطناعي بتوليد المشاهد والمطالبات' : 'Generate complete multi-scene stories, image prompts & YouTube metadata'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Story Templates */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-purple-300 block">
            {isAr ? '✨ قوالب قصص ملهمة سريعة:' : '✨ Quick Story Templates:'}
          </span>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {STORY_TEMPLATES.map((tmpl) => (
              <button
                key={tmpl.id}
                type="button"
                onClick={() => setTopic(tmpl.prompt)}
                className="text-xs bg-slate-950/80 hover:bg-purple-900/40 text-purple-200 border border-purple-500/30 px-3 py-1.5 rounded-xl transition-all whitespace-nowrap flex items-center gap-1.5 active:scale-95 shadow-sm"
              >
                <span>{tmpl.icon}</span>
                <span>{tmpl.label[currentLang === 'ar' ? 'ar' : 'en']}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Story Topic Textarea */}
        <div className="space-y-2">
          <label className="block text-xs font-semibold text-purple-300 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Lightbulb className="w-4 h-4 text-amber-400" />
              {isAr ? 'موضوع القصة / الفكرة' : 'Story Topic or Idea'}
            </span>
            <span className="text-[11px] text-slate-400 font-normal">
              {topic.length} {isAr ? 'حرف' : 'chars'}
            </span>
          </label>
          <div className="relative">
            <textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={
                isAr
                  ? 'اكتب فكرة القصة هنا... مثلاً: قطة شجاعة تكتشف عالم الأسرار في الغابة العجيبة'
                  : 'Enter story topic here... e.g., A friendly puppy who becomes a superhero to save the park'
              }
              rows={3}
              dir={isAr ? 'rtl' : 'ltr'}
              className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-all resize-none shadow-inner"
            />
            {topic && (
              <button
                type="button"
                onClick={() => setTopic('')}
                className="absolute top-3 right-3 text-xs text-slate-400 hover:text-white bg-slate-800/80 px-2 py-0.5 rounded-lg border border-slate-700"
              >
                {isAr ? 'مسح' : 'Clear'}
              </button>
            )}
          </div>
        </div>

        {/* Quick Topic Ideas Chips */}
        <div className="space-y-1.5">
          <span className="text-[11px] font-semibold text-slate-400 block">
            {isAr ? '💡 أفكار جاهزة سريعة:' : '💡 Quick Sample Ideas:'}
          </span>
          <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto pr-1">
            {SAMPLE_IDEAS[currentLang].map((idea, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => selectIdea(idea)}
                className="text-xs bg-slate-800/70 hover:bg-purple-900/40 hover:border-purple-500/40 text-slate-300 hover:text-purple-200 border border-slate-700/80 px-2.5 py-1.5 rounded-xl transition-all text-left dir-auto active:scale-95 flex items-center gap-1.5"
              >
                <span>{idea}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Options Grid: Language, Scenes, Art Style */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
          {/* Language Selector */}
          <div className="space-y-2 bg-slate-950/40 p-3 rounded-2xl border border-slate-800">
            <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
              <Globe className="w-3.5 h-3.5 text-pink-400" />
              {isAr ? 'لغة القصة:' : 'Story Language:'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              {[
                { code: 'en', flag: '🇬🇧', label: 'English' },
                { code: 'ar', flag: '🇸🇦', label: 'العربية' },
                { code: 'fr', flag: '🇫🇷', label: 'Français' },
                { code: 'es', flag: '🇪🇸', label: 'Español' },
              ].map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => onLanguageChange(lang.code as Language)}
                  className={`py-1.5 px-2 rounded-xl text-xs font-semibold border flex items-center justify-center gap-1 transition-all ${
                    currentLang === lang.code
                      ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-400 shadow-md shadow-purple-900/40'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <span>{lang.flag} {lang.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Story Length Selector & Slider (1 - 30 scenes) */}
          <div className="space-y-2 bg-slate-950/40 p-3 rounded-2xl border border-slate-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-amber-400" />
                {isAr ? 'عدد المشاهد:' : 'Story Length:'}
              </label>
              <span className="text-xs font-bold text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-lg border border-amber-500/20">
                {storyLength} {isAr ? 'مشاهد' : 'Scenes'}
              </span>
            </div>
            
            {/* Quick Presets */}
            <div className="flex flex-wrap gap-1.5">
              {[
                { val: 5, label: isAr ? 'قصيرة (5)' : 'Short (5)' },
                { val: 10, label: isAr ? 'متوسطة (10)' : 'Medium (10)' },
                { val: 20, label: isAr ? 'طويلة (20)' : 'Long (20)' },
              ].map((item) => (
                <button
                  key={item.val}
                  type="button"
                  onClick={() => setStoryLength(item.val)}
                  className={`py-1 px-2.5 rounded-lg text-xs font-bold border transition-all ${
                    storyLength === item.val
                      ? 'bg-gradient-to-r from-amber-500 to-pink-500 text-white border-amber-400 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            {/* Custom Range Slider */}
            <input
              type="range"
              min={1}
              max={30}
              value={storyLength}
              onChange={(e) => setStoryLength(Number(e.target.value))}
              className="w-full accent-purple-500 bg-slate-800 h-1.5 rounded-lg cursor-pointer"
            />
          </div>
        </div>

        {/* Leonardo AI Art Style Presets */}
        <div className="space-y-2 bg-slate-950/40 p-3 rounded-2xl border border-slate-800">
          <label className="text-xs font-semibold text-purple-300 flex items-center gap-1.5">
            <Palette className="w-3.5 h-3.5 text-emerald-400" />
            {isAr ? 'نمط رسومات ليوناردو للذكاء الاصطناعي:' : 'Leonardo AI Art Style Preset:'}
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {ART_STYLES.map((style) => (
              <button
                key={style.id}
                type="button"
                onClick={() => setArtStyle(style.id)}
                className={`p-2.5 rounded-xl text-xs text-left transition-all border flex flex-col justify-between ${
                  artStyle === style.id
                    ? 'bg-purple-900/50 border-purple-400 text-white shadow-lg shadow-purple-950/60'
                    : 'bg-slate-900/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center justify-between font-bold mb-0.5">
                  <span className="flex items-center gap-1">
                    <span>{style.icon}</span>
                    <span>{style.name[currentLang]}</span>
                  </span>
                  {artStyle === style.id && <Check className="w-3.5 h-3.5 text-amber-400" />}
                </div>
                <span className="text-[10px] text-slate-400 line-clamp-1">{style.desc}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Submit Generate Button */}
        <button
          type="submit"
          disabled={!topic.trim() || isLoading}
          className="w-full py-4 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:from-purple-500 hover:via-pink-500 hover:to-amber-400 text-white font-black text-base shadow-xl shadow-purple-950/60 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] flex items-center justify-center gap-2 relative overflow-hidden group"
        >
          {isLoading ? (
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 border-3 border-white border-t-transparent rounded-full animate-spin" />
              <span>{isAr ? 'جاري إنشاء القصة والمشاهد والمحتوى...' : 'Generating Kids Story Package...'}</span>
            </div>
          ) : (
            <>
              <Wand2 className="w-5 h-5 text-amber-300 group-hover:rotate-12 transition-transform" />
              <span>{isAr ? '✨ إنشاء القصة والمشاهد الآن' : '✨ Generate Story Package'}</span>
              <Sparkles className="w-4 h-4 text-amber-300" />
            </>
          )}
        </button>
      </form>
    </div>
  );
};
