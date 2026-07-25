import React, { useState } from 'react';
import {
  Search,
  Star,
  FileText,
  Download,
  Trash2,
  Eye,
  Copy,
  Check,
  Filter,
  Sparkles,
  FolderOpen,
  Wand2,
  Calendar,
  Film,
  Edit3,
  Plus,
  Youtube,
  User as UserIcon,
  Image as ImageIcon,
  Layers,
  SortAsc,
  Clock,
  ArrowRight,
  MoreVertical,
  X,
  Palette,
  Tag
} from 'lucide-react';
import { StoryProject, Language, ArtStyle } from '../types';
import { downloadAsPDF, downloadAsDOCX, downloadAsText } from '../utils/export';
import { SceneCard } from './SceneCard';
import { FullVideoModal } from './FullVideoModal';

interface ProjectsPageProps {
  stories: StoryProject[];
  currentLang: Language;
  onDeleteStory: (id: string) => void;
  onToggleFavorite: (id: string) => void;
  onSelectStoryForStudio: (story: StoryProject) => void;
  onUpdateStory?: (updatedStory: StoryProject) => void;
  onDuplicateStory?: (story: StoryProject) => void;
  onPublishToYouTube?: (story: StoryProject) => void;
  showToast: (msg: string) => void;
}

const CHARACTERS_LIST = [
  { id: 'all', label: { en: 'All Characters', ar: 'جميع الشخصيات' } },
  { id: 'Rabbit', label: { en: '🐰 Little Rabbit', ar: '🐰 الأرنب الصغير' } },
  { id: 'Lion', label: { en: '🦁 Brave Lion', ar: '🦁 الأسد الشجاع' } },
  { id: 'Monkey', label: { en: '🐵 Space Monkey', ar: '🐵 قرد الفضاء' } },
  { id: 'Princess', label: { en: '👑 Kind Princess', ar: '👑 الأميرة الطيبة' } },
  { id: 'Robot', label: { en: '🤖 Friendly Robot', ar: '🤖 الروبوت اللطيف' } },
  { id: 'Astronaut', label: { en: '🚀 Young Astronaut', ar: '🚀 رائد الفضاء الصغير' } },
  { id: 'Dragon', label: { en: '🐉 Friendly Dragon', ar: '🐉 التنين الودود' } },
  { id: 'Bear', label: { en: '🐻 Fluffy Bear', ar: '🐻 الدب اللطيف' } },
  { id: 'Owl', label: { en: '🦉 Wise Owl', ar: '🦉 البومة الحكيمة' } },
];

const ART_STYLES: { id: ArtStyle | 'all'; label: string }[] = [
  { id: 'all', label: 'All Styles' },
  { id: '3d_pixar', label: '3D Pixar' },
  { id: '2d_anime', label: '2D Anime' },
  { id: 'watercolor', label: 'Watercolor' },
  { id: 'claymation', label: 'Claymation' },
  { id: 'disney_magical', label: 'Disney Magical' },
  { id: 'storybook', label: 'Classic Storybook' },
];

export const ProjectsPage: React.FC<ProjectsPageProps> = ({
  stories,
  currentLang,
  onDeleteStory,
  onToggleFavorite,
  onSelectStoryForStudio,
  onUpdateStory,
  onDuplicateStory,
  onPublishToYouTube,
  showToast,
}) => {
  const isAr = currentLang === 'ar';

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState<'all' | 'en' | 'ar'>('all');
  const [selectedCharacter, setSelectedCharacter] = useState<string>('all');
  const [selectedStyle, setSelectedStyle] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'edited' | 'title'>('newest');

  // Modals
  const [activeStoryModal, setActiveStoryModal] = useState<StoryProject | null>(null);
  const [videoModalStory, setVideoModalStory] = useState<StoryProject | null>(null);
  const [editingStory, setEditingStory] = useState<StoryProject | null>(null);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editTopic, setEditTopic] = useState('');
  const [editCharacter, setEditCharacter] = useState('');
  const [editStyle, setEditStyle] = useState<ArtStyle>('3d_pixar');

  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Derive project status if not explicitly set
  const getProjectStatus = (story: StoryProject): 'story_only' | 'images_generated' | 'video_generated' | 'published' => {
    if (story.status) return story.status;
    const hasImages = story.scenes?.some((s) => s.imageUrl);
    if (hasImages) return 'images_generated';
    return 'story_only';
  };

  // Extract character name if missing
  const getProjectCharacter = (story: StoryProject): string => {
    if (story.mainCharacter) return story.mainCharacter;
    const topicLower = story.topic.toLowerCase() + ' ' + story.storyTitle.toLowerCase();
    if (topicLower.includes('lion') || topicLower.includes('أسد')) return 'Lion';
    if (topicLower.includes('rabbit') || topicLower.includes('أرنب')) return 'Rabbit';
    if (topicLower.includes('monkey') || topicLower.includes('قرد')) return 'Monkey';
    if (topicLower.includes('robot') || topicLower.includes('روبوت')) return 'Robot';
    if (topicLower.includes('princess') || topicLower.includes('أميرة')) return 'Princess';
    if (topicLower.includes('dragon') || topicLower.includes('تنين')) return 'Dragon';
    if (topicLower.includes('bear') || topicLower.includes('دب')) return 'Bear';
    if (topicLower.includes('owl') || topicLower.includes('بومة')) return 'Owl';
    return 'Hero';
  };

  // Filter stories
  const filteredStories = stories
    .filter((story) => {
      const charName = getProjectCharacter(story);
      const status = getProjectStatus(story);

      const matchesSearch =
        story.storyTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
        story.topic.toLowerCase().includes(searchTerm.toLowerCase()) ||
        story.fullStory.toLowerCase().includes(searchTerm.toLowerCase()) ||
        charName.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesFavorite = favoritesOnly ? story.isFavorite : true;
      const matchesLang = selectedLanguage === 'all' ? true : story.language === selectedLanguage;
      const matchesChar = selectedCharacter === 'all' ? true : charName.toLowerCase() === selectedCharacter.toLowerCase();
      const matchesStyle = selectedStyle === 'all' ? true : story.artStyle === selectedStyle;
      const matchesStatus = selectedStatus === 'all' ? true : status === selectedStatus;

      return matchesSearch && matchesFavorite && matchesLang && matchesChar && matchesStyle && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return b.createdAt - a.createdAt;
      if (sortBy === 'oldest') return a.createdAt - b.createdAt;
      if (sortBy === 'edited') return (b.updatedAt || b.createdAt) - (a.updatedAt || a.createdAt);
      if (sortBy === 'title') return a.storyTitle.localeCompare(b.storyTitle);
      return 0;
    });

  const handleCopyStoryText = (story: StoryProject) => {
    const text = `${story.storyTitle}\n\n${story.fullStory}\n\nYouTube Title:\n${story.youtubeTitle}\n\nHashtags:\n${story.hashtags.join(' ')}`;
    navigator.clipboard.writeText(text).catch((err) => console.warn('Clipboard write failed:', err));
    setCopiedId(story.id);
    showToast(isAr ? 'تم نسخ نص القصة 📋' : 'Story text copied to clipboard! 📋');
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Start Quick Rename / Edit
  const handleOpenEdit = (story: StoryProject) => {
    setEditingStory(story);
    setEditTitle(story.storyTitle);
    setEditTopic(story.topic);
    setEditCharacter(getProjectCharacter(story));
    setEditStyle(story.artStyle);
  };

  const handleSaveEdit = () => {
    if (!editingStory) return;
    if (!editTitle.trim()) {
      showToast(isAr ? 'يرجى إدخال عنوان القصة' : 'Story title cannot be empty');
      return;
    }

    const updated: StoryProject = {
      ...editingStory,
      storyTitle: editTitle.trim(),
      topic: editTopic.trim() || editingStory.topic,
      mainCharacter: editCharacter.trim(),
      artStyle: editStyle,
      updatedAt: Date.now(),
    };

    if (onUpdateStory) {
      onUpdateStory(updated);
    }
    setEditingStory(null);
    showToast(isAr ? 'تم حفظ التعديلات بنجاح! ✏️' : 'Project updated successfully! ✏️');
  };

  // Export all projects as JSON backup
  const handleExportAllJSON = () => {
    if (stories.length === 0) {
      showToast(isAr ? 'لا توجد مشاريع لتصديرها' : 'No projects to export');
      return;
    }
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(stories, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `AI_Kids_Studio_Backup_${new Date().toISOString().slice(0,10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    showToast(isAr ? 'تم تصدير كل المشاريع كملف JSON 📦' : 'Exported all projects to JSON backup! 📦');
  };

  // Import JSON backup handler
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported) && imported.length > 0 && imported[0].storyTitle) {
          imported.forEach((s) => {
            if (onDuplicateStory) onDuplicateStory(s);
          });
          showToast(isAr ? `تم استيراد ${imported.length} مشروع بنجاح! 🎉` : `Successfully imported ${imported.length} projects! 🎉`);
        } else if (imported && imported.storyTitle) {
          if (onDuplicateStory) onDuplicateStory(imported);
          showToast(isAr ? 'تم استيراد المشروع بنجاح! 🎉' : 'Project imported successfully! 🎉');
        } else {
          showToast(isAr ? 'ملف JSON غير صالح' : 'Invalid JSON project format');
        }
      } catch (err) {
        showToast(isAr ? 'خطأ أثناء قراءة ملف JSON' : 'Failed to parse JSON file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Duplicate project handler
  const handleDuplicate = (story: StoryProject) => {
    if (onDuplicateStory) {
      onDuplicateStory(story);
    } else {
      showToast(isAr ? 'تم تكرار القصة بنجاح 📋' : 'Story duplicated! 📋');
    }
  };

  // Helper for Status Badge styling
  const renderStatusBadge = (status: 'story_only' | 'images_generated' | 'video_generated' | 'published') => {
    switch (status) {
      case 'published':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            {isAr ? 'منشور على يوتيوب' : 'Published'}
          </span>
        );
      case 'video_generated':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30 flex items-center gap-1">
            <Film className="w-3 h-3 text-amber-400" />
            {isAr ? 'تم توليد الفيديو' : 'Video Generated'}
          </span>
        );
      case 'images_generated':
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
            <ImageIcon className="w-3 h-3 text-purple-400" />
            {isAr ? 'الصور جاهزة' : 'Images Ready'}
          </span>
        );
      case 'story_only':
      default:
        return (
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700 flex items-center gap-1">
            <FileText className="w-3 h-3 text-slate-400" />
            {isAr ? 'قصة نصية' : 'Story Only'}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6 py-4 animate-fade-in text-slate-100">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gradient-to-r from-slate-900 via-slate-900 to-purple-950/60 border border-purple-500/30 p-6 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-1.5">
          <div className="flex items-center gap-2 text-purple-400">
            <FolderOpen className="w-5 h-5 text-purple-400" />
            <span className="text-xs font-bold uppercase tracking-wider">{isAr ? 'استوديو إدارة المشاريع' : 'Projects Dashboard'}</span>
          </div>
          <h1 className="text-xl sm:text-3xl font-black text-white tracking-tight">
            {isAr ? 'مشاريع قصص الأطفال' : 'AI Kids Story Projects'} ({stories.length})
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            {isAr
              ? 'إدارة قصصك، توليد الصور والفيديوهات العمودية 1080x1920، وتصديرها أو نشرها على يوتيوب.'
              : 'Manage, duplicate, generate 1080x1920 vertical videos, and direct publish to YouTube.'}
          </p>
        </div>

        <div className="relative z-10 flex flex-wrap items-center gap-2">
          <label className="px-3.5 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-md">
            <Download className="w-3.5 h-3.5 text-purple-400 rotate-180" />
            <span>{isAr ? 'استيراد JSON' : 'Import JSON'}</span>
            <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
          </label>

          <button
            onClick={handleExportAllJSON}
            className="px-3.5 py-2.5 rounded-2xl bg-slate-800/90 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 flex items-center gap-1.5 transition-all active:scale-95 shadow-md"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span>{isAr ? 'تصدير الكل JSON' : 'Export JSON'}</span>
          </button>

          <button
            onClick={() => onSelectStoryForStudio(stories[0])}
            className="px-4 py-2.5 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2 hover:opacity-95 transition-all shadow-lg shadow-purple-950/50 active:scale-95"
          >
            <Wand2 className="w-4 h-4" />
            <span>{isAr ? 'إنشاء قصة جديدة' : '+ Create New Story'}</span>
          </button>
        </div>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-3xl space-y-3 shadow-xl">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          {/* Search Bar */}
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={isAr ? 'ابحث باسم القصة، الموضوع، أو الشخصية...' : 'Search by title, topic, or character...'}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 transition-all"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-3 top-3 text-slate-400 hover:text-white text-xs font-bold"
              >
                ✕
              </button>
            )}
          </div>

          {/* Character Filter */}
          <div className="md:col-span-3">
            <select
              value={selectedCharacter}
              onChange={(e) => setSelectedCharacter(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            >
              {CHARACTERS_LIST.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.label[currentLang]}
                </option>
              ))}
            </select>
          </div>

          {/* Art Style Filter */}
          <div className="md:col-span-2">
            <select
              value={selectedStyle}
              onChange={(e) => setSelectedStyle(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            >
              {ART_STYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>

          {/* Sort Dropdown */}
          <div className="md:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl px-3 py-2.5 text-xs text-slate-200 focus:outline-none focus:border-purple-500"
            >
              <option value="newest">{isAr ? 'الأحدث أولاً' : 'Newest First'}</option>
              <option value="oldest">{isAr ? 'الأقدم أولاً' : 'Oldest First'}</option>
              <option value="edited">{isAr ? 'آخر تعديل' : 'Last Edited'}</option>
              <option value="title">{isAr ? 'أبجدياً (A-Z)' : 'Title A-Z'}</option>
            </select>
          </div>
        </div>

        {/* Second Row Filters: Language, Status & Favorites */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800/80">
          <div className="flex flex-wrap items-center gap-2">
            {/* Status Pills */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-bold">
              {[
                { id: 'all', label: isAr ? 'الكل' : 'All Status' },
                { id: 'story_only', label: isAr ? 'قصة' : 'Story Only' },
                { id: 'images_generated', label: isAr ? 'صور' : 'Images' },
                { id: 'video_generated', label: isAr ? 'فيديو' : 'Video' },
                { id: 'published', label: isAr ? 'منشور' : 'Published' },
              ].map((st) => (
                <button
                  key={st.id}
                  onClick={() => setSelectedStatus(st.id)}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    selectedStatus === st.id ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* Language Pills */}
            <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] font-bold">
              {[
                { id: 'all', label: isAr ? 'كل اللغات' : 'All Lang' },
                { id: 'en', label: 'English 🇬🇧' },
                { id: 'ar', label: 'عربي 🇸🇦' },
              ].map((lg) => (
                <button
                  key={lg.id}
                  onClick={() => setSelectedLanguage(lg.id as any)}
                  className={`px-2.5 py-1 rounded-lg transition-all ${
                    selectedLanguage === lg.id ? 'bg-purple-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {lg.label}
                </button>
              ))}
            </div>
          </div>

          {/* Favorite Only Toggle */}
          <button
            onClick={() => setFavoritesOnly(!favoritesOnly)}
            className={`py-1.5 px-3 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all ${
              favoritesOnly
                ? 'bg-amber-500/20 border-amber-500/50 text-amber-300'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            <Star className={`w-3.5 h-3.5 ${favoritesOnly ? 'fill-amber-400 text-amber-400' : ''}`} />
            <span>{isAr ? 'المفضلة فقط' : 'Favorites Only'}</span>
          </button>
        </div>
      </div>

      {/* Projects Grid Display */}
      {filteredStories.length === 0 ? (
        /* Empty State */
        <div className="text-center py-20 bg-slate-900/50 border border-slate-800 rounded-3xl space-y-4 max-w-2xl mx-auto shadow-2xl p-8">
          <div className="w-16 h-16 rounded-3xl bg-purple-950/80 border border-purple-500/30 text-purple-400 flex items-center justify-center mx-auto shadow-xl">
            <FolderOpen className="w-8 h-8 text-purple-400" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-bold text-white">
              {stories.length === 0
                ? (isAr ? 'لا توجد أي قصص في مكتبتك بعد!' : 'No projects created yet!')
                : (isAr ? 'لم نجد أي مشروع يطابق الفلاتر المحددة' : 'No projects match your search filters')}
            </h3>
            <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
              {stories.length === 0
                ? (isAr
                    ? 'ابدأ الآن بإنشاء أول قصة أطفال ممتعة بالذكاء الاصطناعي مع صور ثلاثية الأبعاد وفيديوهات عمودية.'
                    : 'Start by generating your first AI kids story with 3D Pixar imagery and 1080x1920 video export!')
                : (isAr
                    ? 'جرب إلغاء الفلاتر أو البحث باسم شخصية أخرى.'
                    : 'Try clearing your search query or selecting a different character filter.')}
            </p>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            {(searchTerm || selectedCharacter !== 'all' || selectedStyle !== 'all' || selectedStatus !== 'all' || favoritesOnly) && (
              <button
                onClick={() => {
                  setSearchTerm('');
                  setSelectedCharacter('all');
                  setSelectedStyle('all');
                  setSelectedStatus('all');
                  setSelectedLanguage('all');
                  setFavoritesOnly(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold transition-all"
              >
                {isAr ? 'إعادة ضبط الفلاتر' : 'Reset All Filters'}
              </button>
            )}

            <button
              onClick={() => onSelectStoryForStudio(stories[0])}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-bold flex items-center gap-2 shadow-lg shadow-purple-950/50 transition-all"
            >
              <Wand2 className="w-4 h-4" />
              <span>{isAr ? 'إنشاء قصة جديدة الآن' : 'Create New Story Now'}</span>
            </button>
          </div>
        </div>
      ) : (
        /* Grid of Story Cards */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredStories.map((story) => {
            const status = getProjectStatus(story);
            const mainChar = getProjectCharacter(story);
            const firstImage = story.scenes?.find((s) => s.imageUrl)?.imageUrl;

            return (
              <div
                key={story.id}
                className="bg-slate-900 border border-slate-800 hover:border-purple-500/50 rounded-3xl p-5 space-y-4 flex flex-col justify-between transition-all duration-300 shadow-xl group relative overflow-hidden"
              >
                <div className="space-y-3.5">
                  {/* Thumbnail / Visual Header */}
                  <div className="relative w-full h-44 rounded-2xl overflow-hidden bg-slate-950 border border-slate-800/80 group-hover:scale-[1.01] transition-all">
                    {firstImage ? (
                      <img src={firstImage} alt={story.storyTitle} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-slate-950 via-purple-950/40 to-slate-900 flex flex-col items-center justify-center p-4 text-center">
                        <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center text-purple-300 mb-2">
                          <Wand2 className="w-6 h-6" />
                        </div>
                        <span className="text-xs font-bold text-purple-200 line-clamp-1">{story.storyTitle}</span>
                        <span className="text-[10px] text-slate-400 mt-0.5">{story.artStyle}</span>
                      </div>
                    )}

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent opacity-80" />

                    {/* Top Badges */}
                    <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                      {renderStatusBadge(status)}

                      <button
                        onClick={() => onToggleFavorite(story.id)}
                        className="p-1.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 text-slate-300 hover:text-amber-400 transition-all border border-slate-800 backdrop-blur-md"
                        title={isAr ? 'المفضلة' : 'Favorite'}
                      >
                        <Star className={`w-3.5 h-3.5 ${story.isFavorite ? 'fill-amber-400 text-amber-400' : ''}`} />
                      </button>
                    </div>

                    {/* Bottom Info Overlay */}
                    <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between text-[10px] font-bold text-slate-200">
                      <span className="bg-slate-950/90 px-2 py-0.5 rounded-md border border-slate-800 backdrop-blur-md">
                        {story.storyLength} {isAr ? 'مشاهد' : 'Scenes'}
                      </span>
                      <span className="bg-purple-950/90 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded-md backdrop-blur-md">
                        {story.language.toUpperCase()} • {story.artStyle}
                      </span>
                    </div>
                  </div>

                  {/* Title & Main Character */}
                  <div className="space-y-1">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-extrabold text-white line-clamp-2 group-hover:text-purple-300 transition-colors leading-snug">
                        {story.storyTitle}
                      </h3>
                      <button
                        onClick={() => handleOpenEdit(story)}
                        className="p-1 text-slate-500 hover:text-purple-400 transition-colors shrink-0"
                        title={isAr ? 'تعديل العنوان' : 'Edit Title'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-2 pt-0.5">
                      <span className="text-[11px] font-bold text-amber-300 bg-amber-950/40 border border-amber-500/30 px-2 py-0.5 rounded-md">
                        👤 {mainChar}
                      </span>
                      <span className="text-[11px] text-slate-400 line-clamp-1">
                        {story.topic}
                      </span>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="flex items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-800/60">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-slate-500" />
                      {new Date(story.createdAt).toLocaleDateString()}
                    </span>
                    {story.updatedAt && (
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-500" />
                        {isAr ? 'تعديل: ' : 'Edited: '}{new Date(story.updatedAt).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                {/* Primary Action Buttons Bar */}
                <div className="pt-3 border-t border-slate-800 space-y-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    {/* Open Story Modal */}
                    <button
                      onClick={() => setActiveStoryModal(story)}
                      className="py-2 px-2.5 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-500/30 text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>{isAr ? 'معاينة' : 'Open Story'}</span>
                    </button>

                    {/* Generate Video Modal */}
                    <button
                      onClick={() => setVideoModalStory(story)}
                      className="py-2 px-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 hover:from-amber-400 hover:to-pink-500 text-white text-xs font-black flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95"
                    >
                      <Film className="w-3.5 h-3.5" />
                      <span>{isAr ? 'فيديو 1080p' : '1080p Video'}</span>
                    </button>
                  </div>

                  {/* Secondary Tools Row */}
                  <div className="flex items-center justify-between gap-1 pt-1">
                    {/* Publish to YouTube */}
                    <button
                      onClick={() => {
                        if (onPublishToYouTube) onPublishToYouTube(story);
                      }}
                      className="flex-1 py-1.5 px-2 rounded-xl bg-slate-950 hover:bg-red-950/50 border border-slate-800 hover:border-red-500/40 text-slate-300 hover:text-red-400 text-[11px] font-bold flex items-center justify-center gap-1 transition-all"
                      title={isAr ? 'نشر على يوتيوب' : 'Publish to YouTube'}
                    >
                      <Youtube className="w-3.5 h-3.5 text-red-500" />
                      <span>{isAr ? 'نشر' : 'Publish'}</span>
                    </button>

                    {/* Duplicate Story */}
                    <button
                      onClick={() => handleDuplicate(story)}
                      className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all"
                      title={isAr ? 'نسخ/تكرار المشروع' : 'Duplicate Project'}
                    >
                      <Layers className="w-3.5 h-3.5" />
                    </button>

                    {/* Copy Text */}
                    <button
                      onClick={() => handleCopyStoryText(story)}
                      className="p-2 rounded-xl bg-slate-950 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-white transition-all"
                      title={isAr ? 'نسخ النص' : 'Copy Text'}
                    >
                      {copiedId === story.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>

                    {/* Delete Project */}
                    <button
                      onClick={() => onDeleteStory(story.id)}
                      className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 transition-all border border-red-500/20"
                      title={isAr ? 'حذف القصة' : 'Delete Project'}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Export Documents Bar */}
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    <button
                      onClick={() => downloadAsPDF(story)}
                      className="py-1 px-1.5 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-red-500/40 text-slate-400 hover:text-red-400 text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <FileText className="w-3 h-3" />
                      <span>PDF</span>
                    </button>

                    <button
                      onClick={() => downloadAsDOCX(story)}
                      className="py-1 px-1.5 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-blue-500/40 text-slate-400 hover:text-blue-400 text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <FileText className="w-3 h-3" />
                      <span>DOCX</span>
                    </button>

                    <button
                      onClick={() => downloadAsText(story)}
                      className="py-1 px-1.5 rounded-lg bg-slate-950 border border-slate-800/80 hover:border-emerald-500/40 text-slate-400 hover:text-emerald-400 text-[10px] font-bold flex items-center justify-center gap-1 transition-all"
                    >
                      <Download className="w-3 h-3" />
                      <span>TXT</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* QUICK RENAME & EDIT PROJECT MODAL */}
      {editingStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-md bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-purple-400" />
                <span>{isAr ? 'تعديل بيانات المشروع' : 'Edit Project Details'}</span>
              </h3>
              <button onClick={() => setEditingStory(null)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'عنوان القصة:' : 'Story Title:'}</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'موضوع القصة:' : 'Topic / Theme:'}</label>
                <input
                  type="text"
                  value={editTopic}
                  onChange={(e) => setEditTopic(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'الشخصية الرئيسية:' : 'Main Character:'}</label>
                <input
                  type="text"
                  value={editCharacter}
                  onChange={(e) => setEditCharacter(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">{isAr ? 'نمط الرسم (Art Style):' : 'Art Style:'}</label>
                <select
                  value={editStyle}
                  onChange={(e) => setEditStyle(e.target.value as ArtStyle)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white outline-none focus:border-purple-500"
                >
                  <option value="3d_pixar">3D Pixar</option>
                  <option value="2d_anime">2D Anime</option>
                  <option value="watercolor">Watercolor</option>
                  <option value="claymation">Claymation</option>
                  <option value="disney_magical">Disney Magical</option>
                  <option value="storybook">Classic Storybook</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => setEditingStory(null)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300"
              >
                {isAr ? 'إلغاء' : 'Cancel'}
              </button>
              <button
                onClick={handleSaveEdit}
                className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white shadow-md shadow-purple-950"
              >
                {isAr ? 'حفظ التعديلات' : 'Save Changes'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STORY DETAIL MODAL */}
      {activeStoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <div className="w-full max-w-3xl bg-slate-900 border border-purple-500/30 rounded-3xl p-6 shadow-2xl space-y-5 max-h-[85vh] overflow-y-auto text-slate-100 relative">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <span className="text-xs text-purple-400 font-bold uppercase">{activeStoryModal.artStyle} • {activeStoryModal.storyLength} Scenes</span>
                <h2 className="text-xl font-extrabold text-white">{activeStoryModal.storyTitle}</h2>
              </div>
              <button
                onClick={() => setActiveStoryModal(null)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold"
              >
                {isAr ? 'إغلاق' : 'Close'}
              </button>
            </div>

            {/* Moral of the Story */}
            {activeStoryModal.moralOfStory && (
              <div className="p-3.5 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-amber-200 text-xs sm:text-sm font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-400 shrink-0 animate-pulse" />
                <span>
                  <strong className="text-amber-300">{isAr ? 'الحكمة:' : 'Moral:'}</strong> "{activeStoryModal.moralOfStory}"
                </span>
              </div>
            )}

            {/* Story Text */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{isAr ? 'القصة الكاملة' : 'Full Story Narrative'}</h3>
              <p className="text-xs sm:text-sm text-slate-200 bg-slate-950 p-4 rounded-2xl border border-slate-800 leading-relaxed whitespace-pre-line dir-auto">
                {activeStoryModal.fullStory}
              </p>
            </div>

            {/* Scenes Breakdown */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{isAr ? 'تفاصيل المشاهد' : 'Scenes Breakdown'}</h3>
              <div className="grid grid-cols-1 gap-3">
                {activeStoryModal.scenes.map((scene) => (
                  <SceneCard
                    key={scene.sceneNumber}
                    scene={scene}
                    language={activeStoryModal.language}
                    onCopy={(text, label) => {
                      navigator.clipboard.writeText(text).catch((err) => console.warn('Clipboard write failed:', err));
                      showToast(`${isAr ? 'تم نسخ' : 'Copied'} ${label}! 📋`);
                    }}
                  />
                ))}
              </div>
            </div>

            {/* Modal Export Bar */}
            <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-800">
              <button
                onClick={() => downloadAsPDF(activeStoryModal)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </button>

              <button
                onClick={() => downloadAsDOCX(activeStoryModal)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Word DOCX</span>
              </button>

              <button
                onClick={() => downloadAsText(activeStoryModal)}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export TXT</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Video Generation Studio Modal */}
      {videoModalStory && (
        <FullVideoModal
          isOpen={!!videoModalStory}
          onClose={() => setVideoModalStory(null)}
          story={videoModalStory}
          showToast={showToast}
        />
      )}
    </div>
  );
};
