import React, { useState } from 'react';
import {
  Sparkles,
  Wand2,
  Check,
  Globe,
  Layers,
  Palette,
  Compass,
  Heart,
  Smile,
  GraduationCap,
  FileText,
  Download,
  Copy,
  BookOpen,
  Film,
  Zap,
  ChevronDown,
  ChevronUp,
  Loader2,
  Plus,
  Trash2,
  RefreshCw,
  UserCheck,
  CloudCheck,
  Save,
  Pencil,
  ArrowUp,
  ArrowDown,
  Sparkle
} from 'lucide-react';
import { Language, StoryLength, ArtStyle, StoryProject, PageView, Scene } from '../types';
import { SceneCard } from './SceneCard';
import { YouTubeMetadata } from './YouTubeMetadata';
import { ImagePreviewModal } from './ImagePreviewModal';
import { FullVideoModal } from './FullVideoModal';
import { StudioDashboardCards } from './StudioDashboardCards';
import { downloadAsPDF, downloadAsDOCX, downloadAsText, downloadImagesAsZip } from '../utils/export';
import { saveStoryToFirebase } from '../lib/firebaseStories';
import { CharacterManagerModal } from './CharacterManagerModal';

interface LandingPageProps {
  currentLang: Language;
  onLanguageChange: (lang: Language) => void;
  onGenerateStory: (topic: string, language: Language, storyLength: StoryLength, artStyle: ArtStyle) => void;
  isLoading: boolean;
  currentStory: StoryProject | null;
  onUpdateStory?: (updatedStory: StoryProject) => void;
  onNavigate: (view: PageView) => void;
  onOpenAuth: () => void;
  showToast: (msg: string) => void;
}

// Characters List
const CHARACTERS = [
  { id: 'Rabbit', name: { en: 'Rabbit', ar: 'أرنب', fr: 'Lapin', es: 'Conejo' }, emoji: '🐰' },
  { id: 'Bear', name: { en: 'Bear', ar: 'دب', fr: 'Ours', es: 'Oso' }, emoji: '🐻' },
  { id: 'Cat', name: { en: 'Cat', ar: 'قطة', fr: 'Chat', es: 'Gato' }, emoji: '🐱' },
  { id: 'Dog', name: { en: 'Dog', ar: 'كلب', fr: 'Chien', es: 'Perro' }, emoji: '🐶' },
  { id: 'Fox', name: { en: 'Fox', ar: 'ثعلب', fr: 'Renard', es: 'Zorro' }, emoji: '🦊' },
  { id: 'Lion', name: { en: 'Lion', ar: 'أسد', fr: 'Lion', es: 'León' }, emoji: '🦁' },
];

// Themes List
const THEMES = [
  { id: 'Adventure', name: { en: 'Adventure', ar: 'مغامرة', fr: 'Aventure', es: 'Aventura' }, icon: <Compass className="w-4 h-4 text-amber-400" />, emoji: '🧭' },
  { id: 'Magic', name: { en: 'Magic', ar: 'سحر', fr: 'Magie', es: 'Magia' }, icon: <Sparkles className="w-4 h-4 text-purple-400" />, emoji: '✨' },
  { id: 'Friendship', name: { en: 'Friendship', ar: 'صداقة', fr: 'Amitié', es: 'Amistad' }, icon: <Heart className="w-4 h-4 text-pink-400" />, emoji: '🤝' },
  { id: 'Funny', name: { en: 'Funny', ar: 'كوميدي', fr: 'Drôle', es: 'Divertido' }, icon: <Smile className="w-4 h-4 text-yellow-400" />, emoji: '😂' },
  { id: 'Educational', name: { en: 'Educational', ar: 'تعليمي', fr: 'Éducatif', es: 'Educativo' }, icon: <GraduationCap className="w-4 h-4 text-emerald-400" />, emoji: '🎓' },
];

// Styles List
const STYLES: { id: ArtStyle; name: { en: string; ar: string; fr: string; es: string }; icon: string }[] = [
  { id: '3d_pixar', name: { en: 'Pixar 3D', ar: 'بيكسار 3D', fr: 'Pixar 3D', es: 'Pixar 3D' }, icon: '🎨' },
  { id: 'disney_magical', name: { en: 'Disney', ar: 'ديزني', fr: 'Disney', es: 'Disney' }, icon: '🏰' },
  { id: '2d_anime', name: { en: 'Anime', ar: 'أنمي', fr: 'Animé', es: 'Anime' }, icon: '✨' },
  { id: 'storybook', name: { en: 'Storybook', ar: 'قصص مصورة', fr: 'Livre d\'images', es: 'Cuento' }, icon: '📖' },
];

// Languages List
const LANGUAGES: { id: Language; name: string; flag: string }[] = [
  { id: 'en', name: 'English', flag: '🇬🇧' },
  { id: 'ar', name: 'العربية', flag: '🇸🇦' },
  { id: 'fr', name: 'Français', flag: '🇫🇷' },
  { id: 'es', name: 'Español', flag: '🇪🇸' },
];

// Lengths List
const LENGTHS: { value: StoryLength; label: { en: string; ar: string; fr: string; es: string } }[] = [
  { value: 8, label: { en: '8 scenes', ar: '8 مشاهد', fr: '8 scènes', es: '8 escenas' } },
  { value: 10, label: { en: '10 scenes', ar: '10 مشاهد', fr: '10 scènes', es: '10 escenas' } },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  currentLang,
  onLanguageChange,
  onGenerateStory,
  isLoading,
  currentStory,
  onUpdateStory,
  onNavigate,
  onOpenAuth,
  showToast,
}) => {
  const [selectedCharacter, setSelectedCharacter] = useState<string>('Rabbit');
  const [selectedTheme, setSelectedTheme] = useState<string>('Adventure');
  const [selectedStyle, setSelectedStyle] = useState<ArtStyle>('3d_pixar');
  const [selectedLanguage, setSelectedLanguage] = useState<Language>(currentLang || 'en');
  const [selectedLength, setSelectedLength] = useState<StoryLength>(8);
  const [customPlot, setCustomPlot] = useState<string>('');
  const [copiedMaster, setCopiedMaster] = useState(false);

  // Expanded scene state management (map sceneNumber -> boolean)
  const [expandedScenes, setExpandedScenes] = useState<Record<number, boolean>>({});
  const [allExpanded, setAllExpanded] = useState<boolean>(true);

  // Image Generation & Aspect Ratio States
  const [selectedAspectRatio, setSelectedAspectRatio] = useState<any>(currentStory?.aspectRatio || '9:16');
  const [selectedArtStyle, setSelectedArtStyle] = useState<ArtStyle>(currentStory?.artStyle || '3d_pixar');
  const [generatingScenes, setGeneratingScenes] = useState<Record<number, boolean>>({});
  const [isGeneratingAll, setIsGeneratingAll] = useState(false);
  const [queueProgress, setQueueProgress] = useState(0); // 0 to 100%
  const [queueCompletedCount, setQueueCompletedCount] = useState(0);
  const [queueTotalCount, setQueueTotalCount] = useState(0);

  // Character Consistency & Zip Export States
  const [isCharacterModalOpen, setIsCharacterModalOpen] = useState(false);
  const [isZipping, setIsZipping] = useState(false);
  const [zipProgress, setZipProgress] = useState(0);

  const [isVideoModalOpen, setIsVideoModalOpen] = useState(false);
  const [previewModal, setPreviewModal] = useState<{
    isOpen: boolean;
    imageUrl: string;
    sceneNumber: number;
    description?: string;
    voiceoverText?: string;
  } | null>(null);

  const isAr = selectedLanguage === 'ar';

  // Scene Editing & Manipulation State
  const [editingCharacterRef, setEditingCharacterRef] = useState(false);
  const [charRefInput, setCharRefInput] = useState('');
  const [charNameInput, setCharNameInput] = useState('');
  const [regeneratingTextScene, setRegeneratingTextScene] = useState<number | null>(null);

  // Helper to sync changes to state & Firebase
  const persistStoryUpdate = async (updatedStory: StoryProject) => {
    if (onUpdateStory) {
      onUpdateStory(updatedStory);
    }
    try {
      const saved = await saveStoryToFirebase(updatedStory, updatedStory.userId);
      if (saved && onUpdateStory) {
        onUpdateStory(saved);
      }
    } catch (err) {
      console.warn('Auto save to Firebase warning:', err);
    }
  };

  // Edit individual scene
  const handleEditScene = (updatedScene: Scene) => {
    if (!currentStory) return;
    const newScenes = currentStory.scenes.map((s) =>
      s.sceneNumber === updatedScene.sceneNumber ? updatedScene : s
    );
    const updated = { ...currentStory, scenes: newScenes };
    persistStoryUpdate(updated);
    showToast(isAr ? `تم تحديث المشهد #${updatedScene.sceneNumber} وتوفيره في Firebase!` : `Scene #${updatedScene.sceneNumber} updated & auto-saved to Firebase!`);
  };

  // Delete scene
  const handleDeleteScene = (sceneNumber: number) => {
    if (!currentStory) return;
    const filtered = currentStory.scenes.filter((s) => s.sceneNumber !== sceneNumber);
    const reindexed = filtered.map((s, idx) => ({ ...s, sceneNumber: idx + 1 }));
    const updated = { ...currentStory, scenes: reindexed, storyLength: reindexed.length as StoryLength };
    persistStoryUpdate(updated);
    showToast(isAr ? `تم حذف المشهد #${sceneNumber} وإعادة ترتيب المشاهد!` : `Scene #${sceneNumber} deleted & scenes reindexed!`);
  };

  // Add new scene
  const handleAddScene = () => {
    if (!currentStory) return;
    const nextNum = currentStory.scenes.length + 1;
    const charRef = currentStory.characterReference ? `[Character: ${currentStory.characterReference}] ` : '';
    const newScene: Scene = {
      sceneNumber: nextNum,
      sceneDescription: isAr
        ? `المشهد ${nextNum}: مغامرة جديدة وشيقة تبرز الذكاء والشجاعة.`
        : `Scene ${nextNum}: A exciting new moment in the story filled with discovery.`,
      leonardoPrompt: `${charRef}Scene ${nextNum}: Cute hero character in magical ${currentStory.topic}, 9:16 portrait composition, ${currentStory.artStyle} visual style, 8k render, cinematic lighting.`,
      voiceoverText: isAr
        ? `وفي المشهد الجديد رقم ${nextNum}، انطلق بطلنا نحو مغامرة مميزة جديدة!`
        : `And in our exciting new scene #${nextNum}, our little hero steps into a new adventure!`,
      cameraAngle: isAr ? 'لقطة متوسطة متحرّكة (Medium Tracking Shot)' : 'Medium Tracking Shot',
      animationInstructions: isAr ? 'تحرك بمرونة مع ابتسامة عريضة' : 'Dynamic motion with cheerful smile',
      soundEffects: isAr ? 'صوت زقزقة عصافير ونسيم عليل' : 'Gentle wind chimes and bird chirps',
      bgMusicSuggestion: isAr ? 'موسيقى هادئة ومبهجة' : 'Uplifting acoustic guitar melody',
      onScreenText: isAr ? `المشهد ${nextNum}: اكتشاف جديد` : `Scene ${nextNum}: New Adventure`,
    };

    const newScenes = [...currentStory.scenes, newScene];
    const updated = { ...currentStory, scenes: newScenes, storyLength: newScenes.length as StoryLength };
    persistStoryUpdate(updated);
    showToast(isAr ? `تم إضافة المشهد #${nextNum} تلقائياً!` : `Added Scene #${nextNum} to story!`);
  };

  // Move scene up/down
  const handleMoveScene = (sceneNum: number, direction: 'up' | 'down') => {
    if (!currentStory) return;
    const idx = currentStory.scenes.findIndex((s) => s.sceneNumber === sceneNum);
    if (idx < 0) return;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= currentStory.scenes.length) return;

    const copyScenes = [...currentStory.scenes];
    const temp = copyScenes[idx];
    copyScenes[idx] = copyScenes[targetIdx];
    copyScenes[targetIdx] = temp;

    const reindexed = copyScenes.map((s, i) => ({ ...s, sceneNumber: i + 1 }));
    const updated = { ...currentStory, scenes: reindexed };
    persistStoryUpdate(updated);
  };

  // Regenerate single scene text with AI
  const handleRegenerateSceneText = async (sceneNumber: number) => {
    if (!currentStory) return;
    setRegeneratingTextScene(sceneNumber);
    showToast(isAr ? `جاري كتابة المشهد #${sceneNumber} بالذكاء الاصطناعي...` : `AI is rewriting Scene #${sceneNumber}...`);

    try {
      const targetScene = currentStory.scenes.find((s) => s.sceneNumber === sceneNumber);
      const res = await fetch('/api/regenerate-scene-text', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          storyTitle: currentStory.storyTitle,
          sceneNumber,
          currentScene: targetScene,
          topic: currentStory.topic,
          language: currentStory.language,
          artStyle: currentStory.artStyle,
          characterReference: currentStory.characterReference,
        }),
      });

      const resData = await res.json();
      if (resData.success && resData.scene) {
        const newScenes = currentStory.scenes.map((s) =>
          s.sceneNumber === sceneNumber ? { ...resData.scene, imageUrl: s.imageUrl } : s
        );
        const updated = { ...currentStory, scenes: newScenes };
        persistStoryUpdate(updated);
        showToast(isAr ? `تم إعادة توليد نص المشهد #${sceneNumber} بنجاح! ✨` : `Scene #${sceneNumber} regenerated with AI! ✨`);
      }
    } catch (err) {
      console.error('Failed to regenerate scene text:', err);
    } finally {
      setRegeneratingTextScene(null);
    }
  };

  // Single Scene Image Generator with Retry Logic (Up to 2 Retries) & Firebase Sync
  const handleGenerateSceneImage = async (sceneNumber: number, maxRetries = 2): Promise<boolean> => {
    if (!currentStory) return false;

    setGeneratingScenes((prev) => ({ ...prev, [sceneNumber]: true }));

    const targetScene = currentStory.scenes.find((s) => s.sceneNumber === sceneNumber);
    if (!targetScene) return false;

    let attempt = 0;
    let success = false;

    while (attempt <= maxRetries && !success) {
      try {
        if (attempt > 0) {
          console.log(`Retrying image generation for scene #${sceneNumber} (Attempt ${attempt + 1}/${maxRetries + 1})...`);
        }

        const response = await fetch('/api/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: targetScene.leonardoPrompt,
            sceneNumber,
            storyTitle: currentStory.storyTitle,
            topic: currentStory.topic,
            artStyle: selectedArtStyle || currentStory.artStyle || '3d_pixar',
            aspectRatio: selectedAspectRatio || '9:16',
            characterReference: currentStory.characterReference || '',
            characters: currentStory.characters || [],
          }),
        });

        const data = await response.json();
        if (data.success && data.imageUrl) {
          success = true;
          const updatedScenes = currentStory.scenes.map((s) =>
            s.sceneNumber === sceneNumber
              ? {
                  ...s,
                  imageUrl: data.imageUrl,
                  isGeneratingImage: false,
                  aspectRatio: selectedAspectRatio,
                }
              : s
          );

          const updatedStory = {
            ...currentStory,
            scenes: updatedScenes,
            aspectRatio: selectedAspectRatio,
            artStyle: selectedArtStyle,
            status: 'images_generated' as const,
          };

          await persistStoryUpdate(updatedStory);
          showToast(isAr ? `تم توليد صورة المشهد #${sceneNumber} بنجاح وحفظها في Firebase! ✨` : `Generated ${selectedAspectRatio} image for Scene #${sceneNumber} & saved to Firebase! ✨`);
        } else {
          throw new Error(data.error || 'API returned failure');
        }
      } catch (err: any) {
        attempt++;
        console.warn(`Attempt ${attempt} failed for scene #${sceneNumber}:`, err.message || err);
        if (attempt > maxRetries) {
          showToast(isAr ? `فشل توليد صورة المشهد #${sceneNumber}` : `Failed to generate image for Scene #${sceneNumber}.`);
        } else {
          // Wait 1 second before retrying
          await new Promise((res) => setTimeout(res, 1000));
        }
      }
    }

    setGeneratingScenes((prev) => ({ ...prev, [sceneNumber]: false }));
    return success;
  };

  // Batch Image Queue Generator with Realtime Progress Percentage & Retry Resiliency
  const handleGenerateAllImages = async () => {
    if (!currentStory || isGeneratingAll) return;

    const total = currentStory.scenes.length;
    setIsGeneratingAll(true);
    setQueueProgress(0);
    setQueueCompletedCount(0);
    setQueueTotalCount(total);

    showToast(isAr ? `جاري توليد ${total} صور دفعة واحدة أسلوب [${selectedArtStyle}]...` : `Queueing generation for ${total} scenes [${selectedAspectRatio}]...`);

    let completed = 0;
    for (const scene of currentStory.scenes) {
      setGeneratingScenes((prev) => ({ ...prev, [scene.sceneNumber]: true }));
      
      const ok = await handleGenerateSceneImage(scene.sceneNumber, 2);
      completed++;
      setQueueCompletedCount(completed);
      setQueueProgress(Math.round((completed / total) * 100));

      setGeneratingScenes((prev) => ({ ...prev, [scene.sceneNumber]: false }));
    }

    setIsGeneratingAll(false);
    showToast(isAr ? 'تم توليد وتطبيق كافة الصور بنجاح وحفظها في Firebase! 🎉' : 'All scene images generated & auto-saved to Firebase! 🎉');
  };

  // Download All Images as ZIP File
  const handleDownloadAllZip = async () => {
    if (!currentStory) return;
    const generatedCount = currentStory.scenes.filter((s) => s.imageUrl).length;

    if (generatedCount === 0) {
      showToast(isAr ? 'يرجى توليد صورة واحدة على الأقل أولاً!' : 'Please generate at least one scene image first!');
      return;
    }

    setIsZipping(true);
    setZipProgress(10);
    showToast(isAr ? 'جاري ضغط وتحضير ملف ZIP لكافة الصور...' : 'Bundling scene images into ZIP archive...');

    try {
      await downloadImagesAsZip(currentStory, (percent) => setZipProgress(percent));
      showToast(isAr ? 'تم تحميل ملف ZIP بنجاح! 📦' : 'Downloaded All Images ZIP successfully! 📦');
    } catch (err: any) {
      console.error('ZIP download error:', err);
      showToast(isAr ? 'حدث خطأ أثناء إنشاء ملف ZIP' : 'Failed to create ZIP package.');
    } finally {
      setIsZipping(false);
      setZipProgress(0);
    }
  };

  // Download Image Helper
  const handleDownloadImage = async (imageUrl: string, sceneNumber: number) => {
    try {
      showToast(isAr ? 'جاري تحميل الصورة...' : 'Downloading 9:16 image...');
      const cleanTitle = (currentStory?.storyTitle || 'Kids_Story').replace(/[^a-zA-Z0-9]/g, '_');
      const fileName = `${cleanTitle}_Scene_${sceneNumber}_9x16.jpg`;

      if (imageUrl.startsWith('data:')) {
        const a = document.createElement('a');
        a.href = imageUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      } else {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = blobUrl;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(blobUrl);
      }
      showToast(isAr ? 'تم تحميل الصورة بنجاح! 📥' : 'Image downloaded successfully! 📥');
    } catch (err) {
      console.error('Download image error:', err);
      window.open(imageUrl, '_blank');
    }
  };

  const handleLanguageSelect = (lang: Language) => {
    setSelectedLanguage(lang);
    onLanguageChange(lang);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;

    const charObj = CHARACTERS.find((c) => c.id === selectedCharacter);
    const themeObj = THEMES.find((t) => t.id === selectedTheme);

    const charName = charObj?.name[selectedLanguage] || selectedCharacter;
    const themeName = themeObj?.name[selectedLanguage] || selectedTheme;

    let topic = `An exciting ${selectedTheme} story starring a cute ${selectedCharacter}`;
    if (selectedLanguage === 'ar') {
      topic = `قصة ${themeName} ممتعة حول ${charName} اللطيف`;
    } else if (selectedLanguage === 'fr') {
      topic = `Une histoire passionnante de ${themeName} avec un mignon ${charName}`;
    } else if (selectedLanguage === 'es') {
      topic = `Una emocionante historia de ${themeName} con un lindo ${charName}`;
    }

    if (customPlot.trim()) {
      topic += `: ${customPlot.trim()}`;
    }

    onGenerateStory(topic, selectedLanguage, selectedLength, selectedStyle);
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text).catch((err) => console.warn('Clipboard write failed:', err));
    showToast(`${isAr ? 'تم نسخ' : 'Copied'} ${label}! 📋`);
  };

  const handleToggleSceneExpand = (sceneNum: number) => {
    setExpandedScenes((prev) => ({
      ...prev,
      [sceneNum]: prev[sceneNum] !== undefined ? !prev[sceneNum] : false,
    }));
  };

  const handleToggleAllExpanded = () => {
    const nextState = !allExpanded;
    setAllExpanded(nextState);

    if (currentStory) {
      const updated: Record<number, boolean> = {};
      currentStory.scenes.forEach((s) => {
        updated[s.sceneNumber] = nextState;
      });
      setExpandedScenes(updated);
    }
  };

  const handleCopyFullProject = () => {
    if (!currentStory) return;

    const formatted = `
========================================
STORY TITLE: ${currentStory.storyTitle}
========================================

MORAL OF THE STORY:
${currentStory.moralOfStory || 'Kindness, courage, and friendship win every heart.'}

========================================
FULL STORY NARRATIVE:
========================================
${currentStory.fullStory}

========================================
SCENES (${currentStory.scenes.length} SCENES):
========================================
${currentStory.scenes
  .map(
    (sc) => `
[SCENE ${sc.sceneNumber}]
• Scene Summary: ${sc.sceneDescription}
• Voiceover Script: "${sc.voiceoverText}"
• Leonardo AI Image Prompt: ${sc.leonardoPrompt}
• Camera Angle: ${sc.cameraAngle || 'Medium Shot'}
• Animation Instructions: ${sc.animationInstructions || 'Standard'}
• Sound Effects: ${sc.soundEffects || 'Soft ambient'}
• Background Music: ${sc.bgMusicSuggestion || 'Upbeat acoustic score'}
• Text Shown On Screen: "${sc.onScreenText || ''}"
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
    showToast(isAr ? 'تم نسخ المشروع كاملاً!' : 'Copied complete story package!');
    setTimeout(() => setCopiedMaster(false), 2500);
  };

  return (
    <div className="space-y-10 py-6 animate-fade-in text-slate-100 max-w-5xl mx-auto">
      {/* HEADER HERO SECTION */}
      <div className="text-center space-y-4 relative z-10">
        <div className="mx-auto w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-tr from-purple-600 via-pink-500 to-amber-400 p-1 shadow-2xl shadow-purple-500/40 hover:scale-105 transition-all cursor-pointer flex items-center justify-center group">
          <div className="w-full h-full bg-slate-950 rounded-[22px] flex items-center justify-center border border-purple-500/30 group-hover:bg-slate-900 transition-colors">
            <Wand2 className="w-10 h-10 sm:w-12 sm:h-12 text-amber-300 group-hover:rotate-12 transition-transform drop-shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
          </div>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
          <span className="bg-gradient-to-r from-purple-400 via-pink-300 to-amber-300 bg-clip-text text-transparent">
            AI Kids Studio
          </span>
        </h1>

        <p className="text-base sm:text-xl font-medium text-slate-300 max-w-lg mx-auto">
          Create complete multi-scene animated kids stories in one click.
        </p>
      </div>

      {/* QUICK DASHBOARD CARDS */}
      <StudioDashboardCards
        currentLang={selectedLanguage}
        onNavigate={onNavigate}
        onOpenVideoModal={() => setIsVideoModalOpen(true)}
        onOpenAuth={onOpenAuth}
        onFocusTopicForm={() => {
          const formElem = document.getElementById('story-generator-form');
          if (formElem) formElem.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* GENERATOR APP CONTAINER CARD */}
      <div id="story-generator-form" className="bg-slate-900/90 border border-purple-500/30 rounded-3xl p-5 sm:p-8 shadow-2xl shadow-purple-950/60 backdrop-blur-2xl relative overflow-hidden space-y-6">
        <div className="absolute -top-24 -left-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-pink-600/20 rounded-full blur-3xl pointer-events-none" />

        <form onSubmit={handleGenerate} className="space-y-6 relative z-10">
          {/* 1. CHARACTER SELECTOR */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-400 animate-ping" />
              <span>Choose Main Character</span>
            </label>

            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
              {CHARACTERS.map((char) => {
                const isSelected = selectedCharacter === char.id;
                const charLabel = char.name[selectedLanguage] || char.name.en;

                return (
                  <button
                    key={char.id}
                    type="button"
                    onClick={() => setSelectedCharacter(char.id)}
                    className={`p-3 rounded-2xl border transition-all flex flex-col items-center justify-center gap-1.5 cursor-pointer relative ${
                      isSelected
                        ? 'bg-gradient-to-b from-purple-900/80 to-purple-950/80 border-purple-400 text-white shadow-lg shadow-purple-950/80 ring-2 ring-purple-400/50 scale-[1.03]'
                        : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200 hover:bg-slate-900/80'
                    }`}
                  >
                    <span className="text-3xl filter drop-shadow-md">{char.emoji}</span>
                    <span className="text-xs font-bold truncate max-w-full">{charLabel}</span>
                    {isSelected && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 rounded-full bg-purple-500 text-white flex items-center justify-center text-[10px] shadow">
                        <Check className="w-2.5 h-2.5 stroke-[3]" />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. STORY THEME SELECTOR */}
          <div className="space-y-3">
            <label className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-pink-400" />
              <span>Select Story Theme</span>
            </label>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
              {THEMES.map((theme) => {
                const isSelected = selectedTheme === theme.id;
                const themeLabel = theme.name[selectedLanguage] || theme.name.en;

                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => setSelectedTheme(theme.id)}
                    className={`py-3 px-3 rounded-2xl border text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-pink-900/80 to-purple-900/80 border-pink-400 text-white shadow-lg shadow-pink-950/60 ring-2 ring-pink-400/50 scale-[1.02]'
                        : 'bg-slate-950/80 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200 hover:bg-slate-900/80'
                    }`}
                  >
                    <span className="text-base">{theme.emoji}</span>
                    <span>{themeLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. STORY STYLE & LANGUAGE & LENGTH GRID */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
            {/* Story Style */}
            <div className="space-y-2.5 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-amber-400" />
                <span>Story Style</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                {STYLES.map((style) => {
                  const isSelected = selectedStyle === style.id;
                  const styleLabel = style.name[selectedLanguage] || style.name.en;

                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all flex items-center gap-1.5 justify-center ${
                        isSelected
                          ? 'bg-purple-900/80 border-purple-400 text-white shadow'
                          : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{style.icon}</span>
                      <span className="truncate">{styleLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Language */}
            <div className="space-y-2.5 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                <span>Language</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                {LANGUAGES.map((lang) => {
                  const isSelected = selectedLanguage === lang.id;

                  return (
                    <button
                      key={lang.id}
                      type="button"
                      onClick={() => handleLanguageSelect(lang.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-400 shadow'
                          : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <span>{lang.flag}</span>
                      <span>{lang.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Story Length */}
            <div className="space-y-2.5 bg-slate-950/60 p-3.5 rounded-2xl border border-slate-800/80">
              <label className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-emerald-400" />
                <span>Story Length</span>
              </label>

              <div className="grid grid-cols-2 gap-2">
                {LENGTHS.map((len) => {
                  const isSelected = selectedLength === len.value;
                  const lenLabel = len.label[selectedLanguage] || len.label.en;

                  return (
                    <button
                      key={len.value}
                      type="button"
                      onClick={() => setSelectedLength(len.value)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all flex items-center justify-center gap-1.5 ${
                        isSelected
                          ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-400 shadow'
                          : 'bg-slate-900/90 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      <Film className="w-3.5 h-3.5 text-amber-300" />
                      <span>{lenLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* OPTIONAL CUSTOM PLOT DETAILS */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-slate-400 flex items-center justify-between">
              <span>Additional Plot Details (Optional)</span>
              <span className="text-[11px] text-slate-500">e.g., character names, special places or plot twists</span>
            </label>
            <input
              type="text"
              value={customPlot}
              onChange={(e) => setCustomPlot(e.target.value)}
              placeholder="e.g., Sammy the Rabbit searching for a magical golden star in space..."
              className="w-full bg-slate-950/90 border border-slate-800 rounded-2xl px-4 py-3 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-500/20 transition-all"
            />
          </div>

          {/* LARGE GENERATE STORY BUTTON */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-4 sm:py-5 px-6 rounded-2xl bg-gradient-to-r from-purple-600 via-pink-600 to-amber-500 hover:from-purple-500 hover:via-pink-500 hover:to-amber-400 text-white font-black text-base sm:text-lg shadow-2xl shadow-purple-950/80 active:scale-[0.98] transition-all flex items-center justify-center gap-3 relative overflow-hidden group cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isLoading ? (
              <div className="flex items-center gap-3">
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                <span className="animate-pulse">Generating Story with 8 Complete Scenes...</span>
              </div>
            ) : (
              <>
                <Wand2 className="w-6 h-6 text-amber-300 group-hover:rotate-12 transition-transform" />
                <span>Generate Story</span>
                <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
              </>
            )}
          </button>
        </form>
      </div>

      {/* GENERATED STORY OUTPUT DISPLAY */}
      {currentStory && (
        <div className="space-y-8 animate-fade-in pt-4 scroll-mt-10" id="generated-story-output">
          <div className="bg-slate-900/90 border border-purple-500/30 rounded-3xl p-5 sm:p-6 shadow-2xl shadow-purple-950/40 relative overflow-hidden backdrop-blur-xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                  <span className="bg-purple-500/20 text-purple-300 text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-purple-500/30">
                    {currentStory.storyLength} Complete Scenes ({currentStory.language.toUpperCase()})
                  </span>
                  <span className="bg-amber-500/20 text-amber-300 text-xs font-extrabold px-2.5 py-0.5 rounded-full border border-amber-500/30">
                    {currentStory.artStyle.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  {currentStory.storyTitle}
                </h2>
              </div>

              {/* Master Export & Copy Bar */}
              <div className="flex items-center gap-2 flex-wrap">
                {/* Download TXT Button */}
                <button
                  onClick={() => downloadAsText(currentStory)}
                  className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 hover:text-white font-bold text-xs flex items-center gap-1.5 transition-all border border-slate-700/80 shadow"
                  title="Download complete package as plain text"
                >
                  <Download className="w-4 h-4 text-emerald-400" />
                  <span>Download Story as TXT</span>
                </button>

                <button
                  onClick={() => downloadAsPDF(currentStory)}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all border border-slate-700/80"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-400" />
                  <span>PDF</span>
                </button>

                <button
                  onClick={() => downloadAsDOCX(currentStory)}
                  className="py-2.5 px-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-1.5 transition-all border border-slate-700/80"
                >
                  <FileText className="w-3.5 h-3.5 text-blue-400" />
                  <span>DOCX</span>
                </button>

                {/* Generate Full Video Button */}
                <button
                  onClick={() => setIsVideoModalOpen(true)}
                  className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:via-pink-500 hover:to-purple-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-950/50 active:scale-95 transition-all cursor-pointer"
                >
                  <Film className="w-4 h-4 text-amber-300" />
                  <span>{isAr ? 'توليد الفيديو الكامل' : 'Generate Full Video'}</span>
                  <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                </button>

                {/* Master Copy All Button */}
                <button
                  onClick={handleCopyFullProject}
                  className={`py-2.5 px-4 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all shadow-lg active:scale-95 ${
                    copiedMaster
                      ? 'bg-emerald-600 text-white shadow-emerald-950/40'
                      : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white'
                  }`}
                >
                  {copiedMaster ? <Check className="w-4 h-4 text-white" /> : <Copy className="w-4 h-4 text-amber-300" />}
                  <span>{copiedMaster ? (isAr ? 'تم النسخ!' : 'Copied All!') : (isAr ? 'نسخ الكل' : 'Copy All')}</span>
                </button>
              </div>
            </div>

            {/* Moral of the Story Section */}
            {currentStory.moralOfStory && (
              <div className="bg-gradient-to-r from-purple-950/80 via-slate-900/90 to-pink-950/80 border border-purple-500/40 p-4 sm:p-5 rounded-2xl shadow-lg relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start sm:items-center gap-3">
                  <div className="p-2.5 rounded-2xl bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                    <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
                  </div>
                  <div>
                    <span className="text-xs font-black uppercase tracking-wider text-amber-300 block mb-0.5">
                      {isAr ? 'الحكمة والمغزى الأخلاقي من القصة:' : 'Moral of the Story:'}
                    </span>
                    <p className="text-sm sm:text-base font-bold text-white leading-snug">
                      "{currentStory.moralOfStory}"
                    </p>
                  </div>
                </div>

                <button
                  onClick={() =>
                    handleCopyText(
                      currentStory.moralOfStory,
                      isAr ? 'المغزى الأخلاقي' : 'Moral of the story'
                    )
                  }
                  className="text-xs bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 hover:text-white px-3 py-2 rounded-xl border border-purple-500/40 transition-all flex items-center justify-center gap-1.5 shrink-0 active:scale-95"
                >
                  <Copy className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isAr ? 'نسخ الحكمة' : 'Copy Moral'}</span>
                </button>
              </div>
            )}

            {/* Full Story Narrative Box */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4 text-amber-400" />
                  <span>Full Story Narrative:</span>
                </span>
                <button
                  onClick={() => handleCopyText(currentStory.fullStory, 'Full Story')}
                  className="text-xs bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded-xl border border-slate-700 transition-all flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5 text-purple-400" />
                  <span>Copy Full Story</span>
                </button>
              </div>
              <p className="text-sm sm:text-base text-slate-200 leading-relaxed select-all bg-slate-900/60 p-3.5 rounded-xl border border-slate-800 whitespace-pre-line dir-auto">
                {currentStory.fullStory}
              </p>
            </div>

            {/* AI IMAGE GENERATOR MASTER CONTROLS & CHARACTER CONSISTENCY TOOLBAR */}
            <div className="bg-gradient-to-r from-purple-950/80 via-slate-900/90 to-indigo-950/80 p-5 rounded-3xl border border-purple-500/30 space-y-4 shadow-xl">
              {/* Top Row: Aspect Ratio & Art Style Selection */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b border-purple-500/20">
                {/* Aspect Ratio Selector */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                    <span>{isAr ? 'أبعاد الصور (Aspect Ratio):' : 'Image Aspect Ratio:'}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    {[
                      { id: '9:16', label: '9:16 Shorts/TikTok', icon: '📱' },
                      { id: '16:9', label: '16:9 YouTube', icon: '🖥️' },
                      { id: '1:1', label: '1:1 Square/Insta', icon: '⏹️' },
                    ].map((ratio) => (
                      <button
                        key={ratio.id}
                        type="button"
                        onClick={() => setSelectedAspectRatio(ratio.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                          selectedAspectRatio === ratio.id
                            ? 'bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-950/60 scale-105'
                            : 'bg-slate-900/80 text-slate-300 border-slate-700 hover:border-slate-600'
                        }`}
                      >
                        <span>{ratio.icon}</span>
                        <span>{ratio.id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Art Style Quick Selector */}
                <div className="space-y-1.5">
                  <label className="text-[11px] font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                    <Palette className="w-3.5 h-3.5 text-pink-400" />
                    <span>{isAr ? 'الأسلوب الفني (Art Style):' : 'Art Style:'}</span>
                  </label>
                  <select
                    value={selectedArtStyle}
                    onChange={(e) => setSelectedArtStyle(e.target.value as ArtStyle)}
                    className="bg-slate-900 border border-purple-500/30 text-xs font-bold text-slate-100 rounded-xl px-3 py-1.5 focus:outline-none focus:border-purple-400"
                  >
                    <option value="3d_pixar">✨ Pixar 3D Movie</option>
                    <option value="disney_magical">🏰 Magical Disney Fairytale</option>
                    <option value="2d_anime">🌸 2D Anime Ghibli</option>
                    <option value="studio_ghibli">🎨 Studio Ghibli Watercolor</option>
                    <option value="cartoon_network">⚡ Cartoon Network Bold</option>
                    <option value="realistic_cinematic">📸 Realistic Cinematic</option>
                    <option value="watercolor">🖌️ Storybook Watercolor</option>
                    <option value="claymation">🧸 3D Claymation</option>
                  </select>
                </div>

                {/* Character Consistency & ZIP Actions */}
                <div className="flex items-center gap-2 flex-wrap pt-2 md:pt-0">
                  <button
                    type="button"
                    onClick={() => setIsCharacterModalOpen(true)}
                    className="px-3.5 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 text-purple-200 border border-purple-500/40 text-xs font-black flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4 text-emerald-400" />
                    <span>{isAr ? 'إدارة قفل الشخصيات' : 'Manage Characters Lock'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleDownloadAllZip}
                    disabled={isZipping || currentStory.scenes.filter((s) => s.imageUrl).length === 0}
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-amber-300 border border-amber-500/30 text-xs font-black flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                    title={isAr ? 'تحميل جميع الصور كملف ZIP' : 'Download all generated images as ZIP package'}
                  >
                    {isZipping ? (
                      <Loader2 className="w-4 h-4 text-amber-300 animate-spin" />
                    ) : (
                      <Download className="w-4 h-4 text-amber-300" />
                    )}
                    <span>{isZipping ? `${zipProgress}% ZIP...` : (isAr ? 'تحميل ZIP' : 'Download All ZIP')}</span>
                  </button>
                </div>
              </div>

              {/* Character Lock Summary Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold">
                    🔒 Locked Ref
                  </span>
                  <p className="text-slate-300 font-medium truncate max-w-md">
                    {currentStory.characterReference || (isAr ? 'ليو الأسد - سترة بيضاء وجينز أزرق' : 'Pixar 3D cute young hero character with teal sweater')}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2.5 py-1 rounded-xl border border-slate-700 flex items-center gap-1">
                    <CloudCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{isAr ? 'حفظ تلقائي في Firebase' : 'Auto-Saved to Firebase'}</span>
                  </span>
                </div>
              </div>

              {/* QUEUE BATCH GENERATION PROGRESS BAR */}
              {isGeneratingAll && (
                <div className="p-4 bg-slate-950/90 rounded-2xl border border-amber-500/40 space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-amber-300 flex items-center gap-2">
                      <Loader2 className="w-4 h-4 text-amber-400 animate-spin" />
                      <span>{isAr ? `جاري توليد الصور (${queueCompletedCount}/${queueTotalCount})...` : `Generating Scene Images (${queueCompletedCount}/${queueTotalCount})...`}</span>
                    </span>
                    <span className="text-white font-mono">{queueProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-3 overflow-hidden border border-slate-700 p-0.5">
                    <div
                      className="bg-gradient-to-r from-amber-500 via-pink-500 to-purple-500 h-full rounded-full transition-all duration-300 shadow-lg"
                      style={{ width: `${queueProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Scenes Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-2xl bg-purple-500/15 text-purple-400 border border-purple-500/30">
                <Layers className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-lg font-bold text-white">
                  {isAr ? `مشاهد القصة (${currentStory.scenes.length} مشاهد)` : `Story Scenes (1 to ${currentStory.scenes.length})`}
                </h3>
                <p className="text-xs text-slate-400">
                  {isAr ? `رسومات سينمائية ${selectedAspectRatio} بأسلوب ${selectedArtStyle} ووصف وسيناريو صوتي` : `Detailed ${selectedAspectRatio} ${selectedArtStyle} renders, voiceovers & camera directions`}
                </p>
              </div>
            </div>

            {/* Action Toolbar: Add Scene, Generate All Images & Expand/Collapse */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Add New Scene Button */}
              <button
                onClick={handleAddScene}
                className="py-2.5 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 hover:text-emerald-300 border border-emerald-500/30 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 shadow-md cursor-pointer"
                title={isAr ? 'إضافة مشهد جديد إلى القصة' : 'Add new scene to story'}
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>{isAr ? 'إضافة مشهد' : 'Add Scene'}</span>
              </button>

              {/* Generate All Images Button */}
              <button
                onClick={handleGenerateAllImages}
                disabled={isGeneratingAll}
                className="py-2.5 px-4 rounded-xl bg-gradient-to-r from-amber-500 via-pink-600 to-purple-600 hover:from-amber-400 hover:via-pink-500 hover:to-purple-500 text-white text-xs font-black flex items-center gap-2 shadow-lg shadow-purple-950/50 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {isGeneratingAll ? (
                  <Loader2 className="w-4 h-4 text-amber-300 animate-spin" />
                ) : (
                  <Wand2 className="w-4 h-4 text-amber-300" />
                )}
                <span>
                  {isGeneratingAll
                    ? (isAr ? `جاري التوليد (${queueProgress}%)...` : `Generating (${queueProgress}%)...`)
                    : (isAr ? `توليد كافة الصور (${selectedAspectRatio})` : `Generate All Images (${selectedAspectRatio})`)}
                </span>
                <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
              </button>

              {/* Expand / Collapse All Scenes Button */}
              <button
                onClick={handleToggleAllExpanded}
                className="py-2 px-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                {allExpanded ? (
                  <>
                    <ChevronUp className="w-4 h-4 text-purple-400" />
                    <span>{isAr ? 'طي الكروت' : 'Collapse Cards'}</span>
                  </>
                ) : (
                  <>
                    <ChevronDown className="w-4 h-4 text-purple-400" />
                    <span>{isAr ? 'توسيع الكروت' : 'Expand Cards'}</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Render Scene Cards */}
          <div className="space-y-4">
            {currentStory.scenes.map((scene, idx) => (
              <SceneCard
                key={scene.sceneNumber}
                scene={scene}
                language={currentStory.language}
                onCopy={handleCopyText}
                isExpanded={expandedScenes[scene.sceneNumber] ?? allExpanded}
                onToggleExpand={() => handleToggleSceneExpand(scene.sceneNumber)}
                onGenerateImage={handleGenerateSceneImage}
                onDownloadImage={handleDownloadImage}
                onPreviewImage={(imgUrl, sceneNum, desc, vo) =>
                  setPreviewModal({
                    isOpen: true,
                    imageUrl: imgUrl,
                    sceneNumber: sceneNum,
                    description: desc,
                    voiceoverText: vo,
                  })
                }
                isGeneratingImage={generatingScenes[scene.sceneNumber] || false}
                imageUrl={scene.imageUrl}
                onEditScene={handleEditScene}
                onDeleteScene={handleDeleteScene}
                onRegenerateSceneText={handleRegenerateSceneText}
                onMoveSceneUp={(sNum) => handleMoveScene(sNum, 'up')}
                onMoveSceneDown={(sNum) => handleMoveScene(sNum, 'down')}
                isFirst={idx === 0}
                isLast={idx === currentStory.scenes.length - 1}
                isRegeneratingText={regeneratingTextScene === scene.sceneNumber}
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

      {/* Image Full Screen Preview Lightbox Modal */}
      {previewModal && (
        <ImagePreviewModal
          isOpen={previewModal.isOpen}
          onClose={() => setPreviewModal(null)}
          imageUrl={previewModal.imageUrl}
          sceneNumber={previewModal.sceneNumber}
          storyTitle={currentStory?.storyTitle}
          description={previewModal.description}
          voiceoverText={previewModal.voiceoverText}
          language={currentStory?.language || selectedLanguage}
          onDownload={() => handleDownloadImage(previewModal.imageUrl, previewModal.sceneNumber)}
          onRegenerate={() => {
            handleGenerateSceneImage(previewModal.sceneNumber);
            setPreviewModal(null);
          }}
          isRegenerating={generatingScenes[previewModal.sceneNumber]}
        />
      )}

      {/* Full Video Generation Studio Modal */}
      {currentStory && (
        <FullVideoModal
          isOpen={isVideoModalOpen}
          onClose={() => setIsVideoModalOpen(false)}
          story={currentStory}
          showToast={showToast}
        />
      )}

      {/* Character Consistency Manager Modal */}
      {currentStory && (
        <CharacterManagerModal
          isOpen={isCharacterModalOpen}
          onClose={() => setIsCharacterModalOpen(false)}
          characters={currentStory.characters || []}
          mainCharacterReference={currentStory.characterReference}
          language={currentStory.language}
          onSaveCharacters={(updatedCharacters, newMainReference) => {
            const updatedScenes = currentStory.scenes.map((sc) => {
              const cleanPrompt = sc.leonardoPrompt
                .replace(/^\[Character ID:[^\]]+\]\s*/, '')
                .replace(/^\[Character:[^\]]+\]\s*/, '');
              const charTag = newMainReference ? `[Character ID: ${currentStory.characterId || 'char_1'}] (${newMainReference}), ` : '';
              return {
                ...sc,
                leonardoPrompt: `${charTag}${cleanPrompt}`,
              };
            });

            const updatedStory = {
              ...currentStory,
              characters: updatedCharacters,
              characterReference: newMainReference,
              scenes: updatedScenes,
            };

            persistStoryUpdate(updatedStory);
            showToast(isAr ? 'تم تحديث أقفال شخصيات القصة بنجاح وحفظها في Firebase!' : 'Updated & persistent Character References applied across all scenes!');
          }}
        />
      )}

      {/* PLATFORM FEATURES SHOWCASE */}
      <div className="pt-8 border-t border-slate-800/80 grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="bg-slate-900/80 border border-purple-500/20 p-5 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-purple-400 font-bold text-sm">
            <Wand2 className="w-4 h-4" />
            <span>Complete Scene Engineering</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Includes summary, Leonardo image prompt, voiceover script, camera angles, sound FX & music guidance.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-pink-500/20 p-5 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-pink-400 font-bold text-sm">
            <Palette className="w-4 h-4" />
            <span>Leonardo AI Optimized</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Detailed 8K Pixar, Disney, Anime, and Storybook prompts with exact studio lighting & render keywords.
          </p>
        </div>

        <div className="bg-slate-900/80 border border-amber-500/20 p-5 rounded-2xl space-y-2">
          <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
            <Zap className="w-4 h-4" />
            <span>Instant Export & Copy</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            One-click copy for every field, single scene, or full package as plain text TXT, PDF, and DOCX files.
          </p>
        </div>
      </div>
    </div>
  );
};
