import React, { useState } from 'react';
import {
  TrendingUp,
  Sparkles,
  Flame,
  Globe,
  Search,
  Filter,
  Wand2,
  Copy,
  Check,
  Zap,
  BarChart2,
  Eye,
  Clock,
  Award,
  Users,
  ChevronDown,
  ChevronUp,
  Share2,
  Bookmark,
  Lightbulb,
  Hash,
  Image as ImageIcon,
  PlayCircle,
  FileText,
  Tag,
  RefreshCcw,
  CheckCircle2,
  X
} from 'lucide-react';
import { Language, TrendItem } from '../types';

interface AITrendsPageProps {
  currentLang: Language;
  showToast: (msg: string) => void;
  onSelectTrendForStory: (topic: string, character: string, artStyle: string) => void;
}

const COUNTRIES = [
  { id: 'all', flag: '🌐', label: { en: 'All Countries', ar: 'جميع الدول' } },
  { id: 'US', flag: '🇺🇸', label: { en: 'United States', ar: 'الولايات المتحدة' } },
  { id: 'UK', flag: '🇬🇧', label: { en: 'United Kingdom', ar: 'المملكة المتحدة' } },
  { id: 'CA', flag: '🇨🇦', label: { en: 'Canada', ar: 'كندا' } },
  { id: 'AU', flag: '🇦🇺', label: { en: 'Australia', ar: 'أستراليا' } },
  { id: 'FR', flag: '🇫🇷', label: { en: 'France', ar: 'فرنسا' } },
  { id: 'DE', flag: '🇩🇪', label: { en: 'Germany', ar: 'ألمانيا' } },
  { id: 'ES', flag: '🇪🇸', label: { en: 'Spain', ar: 'إسبانيا' } },
  { id: 'AR', flag: '🇸🇦', label: { en: 'Arabic Region', ar: 'الوطن العربي' } },
];

const CATEGORIES = [
  { id: 'all', icon: '✨', label: { en: 'All Themes', ar: 'جميع الموضوعات' } },
  { id: 'Animals', icon: '🐶', label: { en: 'Animals', ar: 'الحيوانات' } },
  { id: 'Adventure', icon: '🚀', label: { en: 'Adventure', ar: 'المغامرات' } },
  { id: 'Magic', icon: '✨', label: { en: 'Magic', ar: 'السحر والعجائب' } },
  { id: 'Funny', icon: '😂', label: { en: 'Funny & Humor', ar: 'مضحك وكوميدي' } },
  { id: 'Educational', icon: '🧠', label: { en: 'Educational', ar: 'تعليمي وتثقيفي' } },
  { id: 'Bedtime Stories', icon: '🌙', label: { en: 'Bedtime Stories', ar: 'قصص قبل النوم' } },
  { id: 'Fairy Tales', icon: '🏰', label: { en: 'Fairy Tales', ar: 'حكايات الخيال' } },
  { id: 'Dinosaurs', icon: '🦖', label: { en: 'Dinosaurs', ar: 'الديناصورات' } },
  { id: 'Superheroes', icon: '🦸‍♂️', label: { en: 'Superheroes', ar: 'الأبطال الخارقون' } },
  { id: 'Space', icon: '🪐', label: { en: 'Space & Planets', ar: 'الفضاء والكواكب' } },
  { id: 'Ocean', icon: '🐙', label: { en: 'Ocean Life', ar: 'عالم المحيطات' } },
  { id: 'Friendship', icon: '🤝', label: { en: 'Friendship & Values', ar: 'الصداقة والقيم' } },
];

const INITIAL_TRENDS: TrendItem[] = [
  {
    id: 'trend_1',
    topic: 'The Detective Bunny & The Lost Golden Carrot',
    category: 'Animals',
    country: 'US',
    language: 'en',
    trendScore: 98,
    competition: 'Low',
    viralPotential: 'Explosive',
    searchVolume: '1.8M searches/mo',
    suggestedAgeGroup: '3-7 years',
    recommendedLength: '45-60 seconds',
    bestUploadTime: '5:00 PM EST',
    difficulty: 'Easy',
    bestTitle: '🐰🔍 Detective Bunny Solves The Mystery of The Missing Golden Carrot! #Shorts',
    thumbnailIdea: '3D Pixar style close-up of a tiny bunny holding a magnifying glass near a glowing golden carrot underground, rich cinematic lighting, vibrant pastel colors.',
    hookScript: 'STOP! 🛑 Did you know Barnaby the Rabbit has only 30 seconds to save the forest’s golden carrot before it disappears forever?!',
    hashtags: ['#KidsShorts', '#DetectiveBunny', '#3DAnimation', '#StoryForKids', '#PixarStyle'],
    keywords: ['kids detective story', 'funny bunny video', '3d pixar kids animation', 'bedtime story shorts'],
    description: 'Join Inspector Barnaby the bunny in a 3D animated adventure as he solves the mystery of the enchanted golden carrot! Perfect for young kids.',
    characterIdea: 'Barnaby the Detective Bunny in a mini brown coat',
  },
  {
    id: 'trend_2',
    topic: 'مغامرة الأسد الصغير في الكوكب السحري',
    category: 'Space',
    country: 'AR',
    language: 'ar',
    trendScore: 96,
    competition: 'Low',
    viralPotential: 'Explosive',
    searchVolume: '1.2M بحث/شهر',
    suggestedAgeGroup: '4-8 سنوات',
    recommendedLength: '50-60 ثانية',
    bestUploadTime: '6:00 م بتوقيت مكة',
    difficulty: 'Easy',
    bestTitle: '🦁🚀 الأسد الصغير يطير إلى كوكب الحلوى المضيء! قصة أطفال سحرية #شورتس',
    thumbnailIdea: 'أسد صغير شجاع يرتدي خوذة رائد فضاء براقة ويقف على كوكب مصنوع من الكب كيك والنجوم المضيئة نمط Pixar 3D.',
    hookScript: 'هل تعلم ماذا يحدث عندما يطير أسد صغير في الفضاء ويهبط على كوكب مصنوع بالكامل من الحلوى المضيئة؟! 🍭✨',
    hashtags: ['#قصص_أطفال', '#أسد_الفضاء', '#رسوم_متحركة', '#انيميشن_اطفال', '#قصة_قبل_النوم'],
    keywords: ['قصص أطفال ثنائية اللغة', 'قصة الأسد الصغير', 'انيميشن أطفال ثلاثي الأبعاد', 'فيديوهات أطفال تعليمية'],
    description: 'شاهد مغامرة الأسد الصغير شيكو وهو يكتشف كوكب النجوم والمفاجآت الممتعة في الفضاء الخارجي!',
    characterIdea: 'الأسد شيكو رائد الفضاء الصغير',
  },
  {
    id: 'trend_3',
    topic: 'Tiny Dinosaur Who Refused To Roar Loudly',
    category: 'Dinosaurs',
    country: 'UK',
    language: 'en',
    trendScore: 95,
    competition: 'Medium',
    viralPotential: 'Very High',
    searchVolume: '950K searches/mo',
    suggestedAgeGroup: '2-6 years',
    recommendedLength: '40-50 seconds',
    bestUploadTime: '4:30 PM GMT',
    difficulty: 'Easy',
    bestTitle: '🦖💖 The Soft-Spoken T-Rex Who Whistled Instead of Roaring! Cute Kids Story',
    thumbnailIdea: 'Cute baby green T-Rex wearing a flower crown, making musical note bubbles floating in an ancient magical jungle, 3D Pixar style.',
    hookScript: 'Every T-Rex roars as loud as thunder! ⚡ But little Rexy had a secret sound that shocked the whole jungle!',
    hashtags: ['#DinosaurKids', '#BabyTRex', '#CuteShorts', '#BedtimeStories', '#AnimationForKids'],
    keywords: ['cute dinosaur video', 'baby rex story', 'kindness stories kids', 'gentle bedtime video'],
    description: 'Learn how baby Rexy taught all the giant dinosaurs that kindness and music are stronger than scary roars!',
    characterIdea: 'Baby Rexy the Whistling T-Rex',
  },
  {
    id: 'trend_4',
    topic: 'Le Petit Dragon et la Machine à Glaces Magique',
    category: 'Magic',
    country: 'FR',
    language: 'fr',
    trendScore: 93,
    competition: 'Low',
    viralPotential: 'High',
    searchVolume: '620K recherches/mois',
    suggestedAgeGroup: '3-8 ans',
    recommendedLength: '45-60 secondes',
    bestUploadTime: '17:00 CET',
    difficulty: 'Easy',
    bestTitle: '🐉🍦 Le Bébé Dragon Qui Crachait de la Glace à la Fraise! Histoire Enfant 3D',
    thumbnailIdea: 'Un petit dragon bleu mignon crachant un nuage de glace à la fraise étincelante sur un château féerique, style 3D Pixar.',
    hookScript: 'Attention! 🛑 Ce bébé dragon ne crache pas du feu... il fait apparaître des montagnes de glace magique!',
    hashtags: ['#HistoireEnfant', '#PetitDragon', '#Animation3D', '#ConteDeFee', '#ShortsFR'],
    keywords: ['histoire dragon mignon', 'dessin anime enfant', 'conte magique 3d', 'video amusante'],
    description: 'Découvrez l\'histoire magique de Barnabé le bébé dragon qui a sauvé la fête du royaume avec de la glace délicieuse!',
    characterIdea: 'Barnabé le Dragon Glacé',
  },
  {
    id: 'trend_5',
    topic: 'Space Monkey Saves The Rainbow Satellite',
    category: 'Space',
    country: 'CA',
    language: 'en',
    trendScore: 92,
    competition: 'Low',
    viralPotential: 'Explosive',
    searchVolume: '880K searches/mo',
    suggestedAgeGroup: '4-9 years',
    recommendedLength: '50-60 seconds',
    bestUploadTime: '6:00 PM EST',
    difficulty: 'Medium',
    bestTitle: '🐵🚀 Astronaut Monkey Repairs The Rainbow Moon! Epic 3D Space Story #Shorts',
    thumbnailIdea: 'Cheeky space monkey holding a wrench while floating near a glowing rainbow moon with ring of stars, high detail Pixar 3D render.',
    hookScript: 'Houston, we have a problem! 🚨 The moon’s rainbow colors just went completely dark! Can Astro Monkey fix it in time?',
    hashtags: ['#SpaceMonkey', '#KidsSpace', '#RainbowMoon', '#3DAnimationShorts', '#FunKidsStory'],
    keywords: ['monkey astronaut', 'space adventure kids', '3d moon story', 'funny sci fi kids'],
    description: 'Watch Astro Monkey Zoom jump from asteroid to asteroid to restore the magical rainbow light across the galaxy!',
    characterIdea: 'Astro Monkey Zoom in orange spacesuit',
  },
  {
    id: 'trend_6',
    topic: 'الكلب اللطيف وتصليح لعبة الأميرة المكسورة',
    category: 'Friendship',
    country: 'AR',
    language: 'ar',
    trendScore: 91,
    competition: 'Medium',
    viralPotential: 'High',
    searchVolume: '780K بحث/شهر',
    suggestedAgeGroup: '3-7 سنوات',
    recommendedLength: '45 ثانية',
    bestUploadTime: '7:00 م بتوقيت دبي',
    difficulty: 'Easy',
    bestTitle: '🐶👑 الكلب الذكي ينقذ لعبة الأميرة الصغيرة في القلعة! قصة عن الصداقة 3D',
    thumbnailIdea: 'جرو صغير لطيف يرتدي قبعة مهندس صغيرة ويحمل مطرقة سحرية ملونة بجانب أميرة صغيرة تبتسم في قلعة وردية 3D Pixar.',
    hookScript: 'الأميرة الصغيرة تبكي لأن لعبتها المفضلة انكسرت! 😭 لكن الجرو بوبي لديه خطة سرية عجيبة!',
    hashtags: ['#قصص_الصداقة', '#جرو_لطيف', '#أميرة_القلعة', '#كرتون_اطفال', '#قصص_مفيدة'],
    keywords: ['قصة الجرو الذكي', 'قصص عن مساعدة الآخرين', 'انيميشن أطفال تعليمي', 'قصة قبل النوم قصيرة'],
    description: 'تعلم كيف أثبت الجرو بوبي أن التعاون والصداقة ينقذون اليوم ويجعلون الجميع سعداء!',
    characterIdea: 'الجرو المهندس بوبي',
  },
  {
    id: 'trend_7',
    topic: 'The Friendly Shark Who Taught Fishes To Dance',
    category: 'Ocean',
    country: 'AU',
    language: 'en',
    trendScore: 90,
    competition: 'Low',
    viralPotential: 'Very High',
    searchVolume: '710K searches/mo',
    suggestedAgeGroup: '2-5 years',
    recommendedLength: '35-45 seconds',
    bestUploadTime: '5:30 PM AEST',
    difficulty: 'Easy',
    bestTitle: '🦈💃 The Dancing Baby Shark Who Hosted Undersea Disco Party! #KidsShorts',
    thumbnailIdea: 'Vibrant underwater coral reef with a smiling baby blue shark wearing headphones surrounded by dancing colorful jellyfish, 3D Pixar style.',
    hookScript: 'Who said sharks are scary?! 😱 Meet Sammy the Shark, the best dance instructor in the entire coral ocean!',
    hashtags: ['#BabySharkDance', '#OceanKids', '#DancingShark', '#CuteFishStory', '#UnderseaParty'],
    keywords: ['baby shark story', 'underwater dance video', 'cute ocean story kids', 'funny sea animals'],
    description: 'Sammy the Shark turns fears into cheers with an epic under-the-sea dance battle for all ocean friends!',
    characterIdea: 'Sammy the DJ Baby Shark',
  },
  {
    id: 'trend_8',
    topic: 'El Robot Amigable Que Plantaba Flores Brillantes',
    category: 'Educational',
    country: 'ES',
    language: 'es',
    trendScore: 89,
    competition: 'Low',
    viralPotential: 'High',
    searchVolume: '540K búsquedas/mes',
    suggestedAgeGroup: '4-8 años',
    recommendedLength: '50-60 segundos',
    bestUploadTime: '18:30 CET',
    difficulty: 'Easy',
    bestTitle: '🤖🌸 ¡El Robot Amigable Que Transformó El Desierto En Un Jardín Mágico! 3D',
    thumbnailIdea: 'Lindo robot metálico blanco con ojos brillantes azules regando una flor gigante luminosa de colores arcoíris, estilo Pixar 3D.',
    hookScript: '¡Increíble! 🤖 Este pequeño robot no usa baterías de metal... ¡se alimenta de la sonrisa de las flores brillantes!',
    hashtags: ['#HistoriasParaNiños', '#RobotAmigable', '#CuentosInfantiles', '#Animacion3D', '#ShortsES'],
    keywords: ['cuentos de robots', 'historias educativas niños', 'robot jardinero 3d', 'cuentos infantiles'],
    description: 'Acompaña a Beep el robot en su misión ecológica para convertir terrenos oscuros en selvas llenas de color y alegría.',
    characterIdea: 'Beep el Robot Jardinero',
  },
];

export const AITrendsPage: React.FC<AITrendsPageProps> = ({
  currentLang,
  showToast,
  onSelectTrendForStory,
}) => {
  const isAr = currentLang === 'ar';

  // State
  const [trendsList, setTrendsList] = useState<TrendItem[]>(INITIAL_TRENDS);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCountry, setSelectedCountry] = useState('all');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedDifficulty, setSelectedDifficulty] = useState('all');
  const [minViralScore, setMinViralScore] = useState<number>(0);
  const [expandedTrendId, setExpandedTrendId] = useState<string | null>(trendsList[0]?.id || null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isAiScanning, setIsAiScanning] = useState(false);

  // Copy helper
  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch((err) => console.warn('Clipboard write failed:', err));
    setCopiedField(label);
    showToast(`${isAr ? 'تم نسخ' : 'Copied'} ${label}! 📋`);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // AI Live Scan simulation
  const handleRefreshScan = () => {
    setIsAiScanning(true);
    showToast(isAr ? 'جاري تحليل خوارزميات يوتيوب والفرص الساخنة...' : 'AI scanning live YouTube Shorts trends & search spikes...');

    setTimeout(() => {
      // Shuffle & boost scores
      const updated = trendsList.map((t) => ({
        ...t,
        trendScore: Math.min(99, Math.max(88, Math.floor(Math.random() * 12) + 88)),
      }));
      setTrendsList(updated);
      setIsAiScanning(false);
      showToast(isAr ? 'تم تحديث الاتجاهات بنجاح 🔥' : 'Trends refreshed with real-time AI metrics! 🔥');
    }, 1200);
  };

  // Filter trends
  const filteredTrends = trendsList.filter((trend) => {
    const matchesSearch =
      trend.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trend.bestTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      trend.category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCountry = selectedCountry === 'all' ? true : trend.country === selectedCountry;
    const matchesCategory = selectedCategory === 'all' ? true : trend.category === selectedCategory;
    const matchesDiff = selectedDifficulty === 'all' ? true : trend.difficulty === selectedDifficulty;
    const matchesScore = trend.trendScore >= minViralScore;

    return matchesSearch && matchesCountry && matchesCategory && matchesDiff && matchesScore;
  });

  return (
    <div className="space-y-6 py-4 animate-fade-in text-slate-100">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-cyan-950/60 to-slate-900 border border-cyan-500/30 p-6 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 text-cyan-400">
            <TrendingUp className="w-5 h-5 text-cyan-400 animate-pulse" />
            <span className="text-xs font-bold uppercase tracking-wider">
              {isAr ? 'مستكشف الاتجاهات الذكي' : 'AI Shorts Trend Radar'}
            </span>
            <span className="px-2.5 py-0.5 rounded-full bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 text-[10px] font-bold flex items-center gap-1">
              <Flame className="w-3 h-3 text-amber-400 fill-amber-400" />
              {isAr ? 'محدث للذكاء الاصطناعي 2026' : 'Real-time Viral Score Engine'}
            </span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
            {isAr ? 'مكتشف أفكار فيديوهات الأطفال الشائعة' : 'AI Kids YouTube Shorts Trends'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-300 max-w-2xl">
            {isAr
              ? 'اكتشف الأفكار الأكثر مشاهدة للأطفال حسب الدولة، ونسبة الانتشار، واصنع قصتك بضغطة زر واحدة!'
              : 'Discover viral kids Shorts ideas by country, competition level, and target age. Generate instant stories from top trends.'}
          </p>
        </div>

        <button
          onClick={handleRefreshScan}
          disabled={isAiScanning}
          className="relative z-10 px-5 py-3 rounded-2xl bg-gradient-to-r from-cyan-600 via-blue-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-cyan-950/50 transition-all active:scale-95 shrink-0"
        >
          <RefreshCcw className={`w-4 h-4 ${isAiScanning ? 'animate-spin' : ''}`} />
          <span>{isAr ? 'مسح الفيديوهات الشائعة الآن' : 'Scan Live Trends'}</span>
        </button>
      </div>

      {/* FILTER & CATEGORY TOOLBAR */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-3xl space-y-3 shadow-xl">
        {/* Country Selector Tabs */}
        <div className="space-y-1">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {isAr ? 'اختر الدولة / المنطقة:' : 'Target Country / Market:'}
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {COUNTRIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setSelectedCountry(c.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedCountry === c.id
                    ? 'bg-cyan-600 text-white shadow-md shadow-cyan-950'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span>{c.flag}</span>
                <span>{c.label[currentLang]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Categories Bar */}
        <div className="space-y-1 pt-1 border-t border-slate-800">
          <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
            {isAr ? 'موضوع / تصنيف الفيديو:' : 'Category / Story Theme:'}
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1 custom-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                  selectedCategory === cat.id
                    ? 'bg-purple-600 text-white shadow-md shadow-purple-950'
                    : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.label[currentLang]}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Search & Additional Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 pt-2 border-t border-slate-800">
          {/* Search */}
          <div className="sm:col-span-5 relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'ابحث عن فكرة أو كلمة مفتاحية...' : 'Search trend keywords or topics...'}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white outline-none focus:border-cyan-500"
            />
          </div>

          {/* Difficulty */}
          <div className="sm:col-span-3">
            <select
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none focus:border-cyan-500"
            >
              <option value="all">{isAr ? 'كل درجات الصعوبة' : 'All Difficulties'}</option>
              <option value="Easy">{isAr ? 'سهل للتوليد (Easy)' : 'Easy Creation'}</option>
              <option value="Medium">{isAr ? 'متوسط (Medium)' : 'Medium'}</option>
              <option value="Hard">{isAr ? 'متقدم (Hard)' : 'Advanced'}</option>
            </select>
          </div>

          {/* Viral Score threshold */}
          <div className="sm:col-span-4">
            <select
              value={minViralScore}
              onChange={(e) => setMinViralScore(Number(e.target.value))}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-300 outline-none focus:border-cyan-500"
            >
              <option value={0}>{isAr ? 'كل نتائج الانتشار' : 'All Trend Scores'}</option>
              <option value={90}>{isAr ? 'نقاط انتشار +90 (🔥 شديد الانتشار)' : 'Score 90+ (Hot Viral)'}</option>
              <option value={94}>{isAr ? 'نقاط انتشار +94 (🚀 متصدر يوتيوب)' : 'Score 94+ (Top Tier)'}</option>
            </select>
          </div>
        </div>
      </div>

      {/* TREND CARDS GRID */}
      {filteredTrends.length === 0 ? (
        <div className="text-center py-16 bg-slate-900/50 border border-slate-800 rounded-3xl space-y-3">
          <Sparkles className="w-10 h-10 text-cyan-400 mx-auto" />
          <h3 className="text-base font-bold text-white">
            {isAr ? 'لم نجد اتجاهات تطابق البحث المحدد' : 'No viral trends found matching criteria'}
          </h3>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {isAr ? 'جرب اختيار دولة أخرى أو إعادة ضبط الفلاتر.' : 'Try clearing filters or scanning all countries.'}
          </p>
          <button
            onClick={() => {
              setSearchTerm('');
              setSelectedCountry('all');
              setSelectedCategory('all');
              setSelectedDifficulty('all');
              setMinViralScore(0);
            }}
            className="px-4 py-2 rounded-xl bg-slate-800 text-xs font-bold text-slate-200"
          >
            {isAr ? 'إعادة ضبط الفلاتر' : 'Reset All Filters'}
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredTrends.map((trend) => {
            const isExpanded = expandedTrendId === trend.id;

            return (
              <div
                key={trend.id}
                className={`bg-slate-900 border rounded-3xl transition-all duration-300 shadow-xl overflow-hidden ${
                  isExpanded ? 'border-cyan-500/60 ring-1 ring-cyan-500/30' : 'border-slate-800 hover:border-slate-700'
                }`}
              >
                {/* Main Card Header */}
                <div className="p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    {/* Badges Row */}
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Score Badge */}
                      <span className="px-2.5 py-1 rounded-xl bg-gradient-to-r from-amber-500 to-red-600 text-white font-black text-xs flex items-center gap-1 shadow-md">
                        <Flame className="w-3.5 h-3.5 fill-white" />
                        <span>{trend.trendScore}/100</span>
                      </span>

                      {/* Competition Badge */}
                      <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-[11px] font-bold">
                        {isAr ? 'منافسة:' : 'Comp:'} {trend.competition}
                      </span>

                      {/* Viral Potential */}
                      <span className="px-2.5 py-0.5 rounded-lg bg-purple-500/15 border border-purple-500/30 text-purple-300 text-[11px] font-bold">
                        🚀 {trend.viralPotential}
                      </span>

                      {/* Category */}
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-[11px] font-bold">
                        {trend.category}
                      </span>

                      {/* Country Flag */}
                      <span className="px-2.5 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-[11px] font-bold flex items-center gap-1">
                        <Globe className="w-3 h-3 text-cyan-400" />
                        {trend.country} ({trend.language.toUpperCase()})
                      </span>
                    </div>

                    {/* Topic Title */}
                    <h3 className="text-lg font-black text-white hover:text-cyan-300 transition-colors">
                      {trend.topic}
                    </h3>

                    {/* Quick Metrics Line */}
                    <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400 pt-0.5">
                      <span className="flex items-center gap-1">
                        <BarChart2 className="w-3.5 h-3.5 text-cyan-400" />
                        <strong className="text-slate-200">{trend.searchVolume}</strong>
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-amber-400" />
                        <span>{isAr ? 'الفئة العمرية:' : 'Age:'} <strong className="text-slate-200">{trend.suggestedAgeGroup}</strong></span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-pink-400" />
                        <span>{isAr ? 'المدة:' : 'Length:'} <strong className="text-slate-200">{trend.recommendedLength}</strong></span>
                      </span>
                      <span className="flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-emerald-400" />
                        <span>{isAr ? 'أفضل وقت:' : 'Best Time:'} <strong className="text-slate-200">{trend.bestUploadTime}</strong></span>
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 w-full md:w-auto justify-end shrink-0">
                    <button
                      onClick={() =>
                        onSelectTrendForStory(
                          trend.topic,
                          trend.characterIdea || 'Hero Bunny',
                          '3d_pixar'
                        )
                      }
                      className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 hover:from-cyan-400 hover:to-purple-500 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-cyan-950/50 transition-all active:scale-95"
                    >
                      <Wand2 className="w-4 h-4" />
                      <span>{isAr ? 'توليد القصة من التريند' : 'Generate Story'}</span>
                    </button>

                    <button
                      onClick={() => setExpandedTrendId(isExpanded ? null : trend.id)}
                      className="p-2.5 rounded-2xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all"
                      title={isAr ? 'عرض توصيات الذكاء الاصطناعي' : 'Toggle AI Insights'}
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* EXPANDABLE AI RECOMMENDATIONS PANEL */}
                {isExpanded && (
                  <div className="border-t border-slate-800 bg-slate-950/80 p-5 space-y-4 animate-fade-in">
                    <div className="flex items-center gap-2 text-xs font-bold text-cyan-400 uppercase tracking-wider">
                      <Sparkles className="w-4 h-4 text-cyan-400" />
                      <span>{isAr ? 'توصيات الذكاء الاصطناعي الكاملة لليوتيوب' : 'AI YouTube Optimization Blueprint'}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Best Title */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-amber-400 flex items-center gap-1">
                            <FileText className="w-3.5 h-3.5" />
                            {isAr ? 'أفضل عنوان جذاب لليوتيوب:' : 'Recommended YouTube Title:'}
                          </span>
                          <button
                            onClick={() => handleCopy(trend.bestTitle, 'Title')}
                            className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            {isAr ? 'نسخ' : 'Copy'}
                          </button>
                        </div>
                        <p className="text-xs font-bold text-white bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                          {trend.bestTitle}
                        </p>
                      </div>

                      {/* First 3 Seconds Hook */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-pink-400 flex items-center gap-1">
                            <PlayCircle className="w-3.5 h-3.5" />
                            {isAr ? 'الخطفة الأولى (أول 3 ثواني):' : '3-Second Viral Hook:'}
                          </span>
                          <button
                            onClick={() => handleCopy(trend.hookScript, 'Hook')}
                            className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            {isAr ? 'نسخ' : 'Copy'}
                          </button>
                        </div>
                        <p className="text-xs text-slate-200 bg-slate-950 p-2.5 rounded-xl border border-slate-800 leading-relaxed italic">
                          "{trend.hookScript}"
                        </p>
                      </div>

                      {/* Thumbnail Prompt Idea */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1.5 md:col-span-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-purple-400 flex items-center gap-1">
                            <ImageIcon className="w-3.5 h-3.5" />
                            {isAr ? 'فكرة وبرومبت الصورة المصغرة (Leonardo / Midjourney Prompt):' : 'Thumbnail Prompt Idea:'}
                          </span>
                          <button
                            onClick={() => handleCopy(trend.thumbnailIdea, 'Thumbnail Prompt')}
                            className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            {isAr ? 'نسخ' : 'Copy'}
                          </button>
                        </div>
                        <p className="text-xs text-slate-300 bg-slate-950 p-2.5 rounded-xl border border-slate-800">
                          {trend.thumbnailIdea}
                        </p>
                      </div>

                      {/* Hashtags */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-emerald-400 flex items-center gap-1">
                            <Hash className="w-3.5 h-3.5" />
                            {isAr ? 'الهاشتاجات المقترحة:' : 'Best Hashtags:'}
                          </span>
                          <button
                            onClick={() => handleCopy(trend.hashtags.join(' '), 'Hashtags')}
                            className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            {isAr ? 'نسخ الكل' : 'Copy All'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {trend.hashtags.map((tag, i) => (
                            <span key={i} className="text-[10px] font-bold text-emerald-300 bg-emerald-950/60 px-2 py-0.5 rounded-md border border-emerald-500/30">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Keywords */}
                      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3.5 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-cyan-400 flex items-center gap-1">
                            <Tag className="w-3.5 h-3.5" />
                            {isAr ? 'الكلمات المفتاحية (SEO Tags):' : 'Target Keywords:'}
                          </span>
                          <button
                            onClick={() => handleCopy(trend.keywords.join(', '), 'Keywords')}
                            className="text-[10px] text-slate-400 hover:text-white flex items-center gap-1"
                          >
                            <Copy className="w-3 h-3" />
                            {isAr ? 'نسخ' : 'Copy'}
                          </button>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {trend.keywords.map((kw, i) => (
                            <span key={i} className="text-[10px] text-cyan-200 bg-cyan-950/60 px-2 py-0.5 rounded-md border border-cyan-500/30">
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
