import React, { useState } from 'react';
import {
  Copy,
  Check,
  Volume2,
  Square,
  Image,
  Mic,
  FileText,
  ChevronDown,
  ChevronUp,
  Camera,
  Clapperboard,
  Headphones,
  Music,
  Type,
  Sparkles,
  Wand2,
  RefreshCw,
  Download,
  Maximize2,
  Loader2,
  Pencil,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  X
} from 'lucide-react';
import { Scene, Language } from '../types';
import { speakText, stopSpeech } from '../utils/speech';

interface SceneCardProps {
  scene: Scene;
  language: Language;
  onCopy: (text: string, label: string) => void;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
  onGenerateImage?: (sceneNumber: number) => void;
  onDownloadImage?: (imageUrl: string, sceneNumber: number) => void;
  onPreviewImage?: (imageUrl: string, sceneNumber: number, description: string, voiceoverText: string) => void;
  isGeneratingImage?: boolean;
  imageUrl?: string;
  onEditScene?: (updatedScene: Scene) => void;
  onDeleteScene?: (sceneNumber: number) => void;
  onRegenerateSceneText?: (sceneNumber: number) => void;
  onMoveSceneUp?: (sceneNumber: number) => void;
  onMoveSceneDown?: (sceneNumber: number) => void;
  isFirst?: boolean;
  isLast?: boolean;
  isRegeneratingText?: boolean;
}

export const SceneCard: React.FC<SceneCardProps> = ({
  scene,
  language,
  onCopy,
  isExpanded: externalIsExpanded,
  onToggleExpand,
  onGenerateImage,
  onDownloadImage,
  onPreviewImage,
  isGeneratingImage: propIsGenerating,
  imageUrl: propImageUrl,
  onEditScene,
  onDeleteScene,
  onRegenerateSceneText,
  onMoveSceneUp,
  onMoveSceneDown,
  isFirst = false,
  isLast = false,
  isRegeneratingText = false,
}) => {
  const [internalIsExpanded, setInternalIsExpanded] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);

  // Field specific copy feedback states
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Inline Edit Mode
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState<Scene>({ ...scene });

  const isAr = language === 'ar';
  const isExpanded = externalIsExpanded !== undefined ? externalIsExpanded : internalIsExpanded;

  // Use props if provided, otherwise fallback to scene fields
  const isGenerating = propIsGenerating ?? scene.isGeneratingImage ?? false;
  const imageUrl = propImageUrl || scene.imageUrl;

  const handleToggle = () => {
    if (onToggleExpand) {
      onToggleExpand();
    } else {
      setInternalIsExpanded((prev) => !prev);
    }
  };

  const copyWithFeedback = (text: string, label: string, fieldKey: string) => {
    onCopy(text, label);
    setCopiedField(fieldKey);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const toggleVoiceoverSpeech = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      setIsPlaying(true);
      speakText(scene.voiceoverText, language, () => setIsPlaying(false));
    }
  };

  const copyFullScene = (e: React.MouseEvent) => {
    e.stopPropagation();
    const sceneText = `
[SCENE #${scene.sceneNumber}]
• Scene Summary: ${scene.sceneDescription}
• Voiceover Script: "${scene.voiceoverText}"
• Leonardo AI Image Prompt: ${scene.leonardoPrompt}
• Camera Angle: ${scene.cameraAngle || 'Medium Shot'}
• Animation Instructions: ${scene.animationInstructions || 'Standard'}
• Sound Effects: ${scene.soundEffects || 'Soft ambient'}
• Background Music: ${scene.bgMusicSuggestion || 'Upbeat acoustic score'}
• Text Shown On Screen: "${scene.onScreenText || ''}"
`.trim();

    copyWithFeedback(
      sceneText,
      isAr ? `المشهد الكامل #${scene.sceneNumber}` : `Full Scene #${scene.sceneNumber}`,
      'fullScene'
    );
  };

  const handleSaveEdit = () => {
    if (onEditScene) {
      onEditScene(editData);
    }
    setIsEditing(false);
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 hover:border-purple-500/40 rounded-3xl transition-all shadow-xl hover:shadow-purple-950/20 overflow-hidden backdrop-blur-md">
      {/* EXPANDABLE HEADER BAR */}
      <div
        onClick={handleToggle}
        className="p-4 sm:p-5 flex items-center justify-between cursor-pointer bg-slate-900/90 hover:bg-slate-800/60 transition-colors select-none group border-b border-slate-800/80"
      >
        <div className="flex items-center gap-3 min-w-0 pr-2">
          <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-2xl bg-gradient-to-tr from-purple-600 via-pink-600 to-amber-500 text-white font-black text-sm sm:text-base flex items-center justify-center shadow-lg shadow-purple-950/50 shrink-0">
            #{scene.sceneNumber}
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-black text-white truncate">
                {isAr ? `المشهد ${scene.sceneNumber}` : `Scene ${scene.sceneNumber}`}
              </h3>
              {imageUrl && (
                <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-emerald-400" />
                  <span>9:16 Image</span>
                </span>
              )}
              {scene.onScreenText && !imageUrl && (
                <span className="hidden sm:inline-block text-[11px] bg-purple-500/15 text-purple-300 px-2.5 py-0.5 rounded-full border border-purple-500/20 truncate max-w-[180px]">
                  {scene.onScreenText}
                </span>
              )}
            </div>
            <p className="text-xs text-slate-400 truncate max-w-md">
              {scene.sceneDescription}
            </p>
          </div>
        </div>

        {/* Action controls right */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
          {/* Reorder Buttons */}
          {onMoveSceneUp && !isFirst && (
            <button
              type="button"
              onClick={() => onMoveSceneUp(scene.sceneNumber)}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-all"
              title={isAr ? 'تحريك للأعلى' : 'Move scene up'}
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
          )}
          {onMoveSceneDown && !isLast && (
            <button
              type="button"
              onClick={() => onMoveSceneDown(scene.sceneNumber)}
              className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80 transition-all"
              title={isAr ? 'تحريك للأسفل' : 'Move scene down'}
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Regenerate Text with AI */}
          {onRegenerateSceneText && (
            <button
              type="button"
              onClick={() => onRegenerateSceneText(scene.sceneNumber)}
              disabled={isRegeneratingText}
              className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl bg-purple-600/20 hover:bg-purple-600/40 text-purple-300 hover:text-purple-100 border border-purple-500/30 text-xs font-bold transition-all flex items-center gap-1"
              title={isAr ? 'إعادة كتابة النص بالذكاء الاصطناعي' : 'Regenerate text with AI'}
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isRegeneratingText ? 'animate-spin text-amber-400' : 'text-purple-400'}`} />
              <span className="hidden md:inline">{isAr ? 'إعادة التوليد' : 'AI Rewrite'}</span>
            </button>
          )}

          {/* Edit Scene Button */}
          {onEditScene && (
            <button
              type="button"
              onClick={() => {
                setEditData({ ...scene });
                setIsEditing(!isEditing);
              }}
              className={`p-1.5 sm:px-2.5 sm:py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1 border ${
                isEditing
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border-slate-700/80'
              }`}
              title={isAr ? 'تعديل المشهد' : 'Edit scene'}
            >
              <Pencil className="w-3.5 h-3.5 text-amber-400" />
              <span className="hidden sm:inline">{isEditing ? (isAr ? 'إلغاء' : 'Cancel') : (isAr ? 'تعديل' : 'Edit')}</span>
            </button>
          )}

          {/* Delete Scene Button */}
          {onDeleteScene && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm(isAr ? `هل أنت تأكد من حذف المشهد ${scene.sceneNumber}؟` : `Delete scene #${scene.sceneNumber}?`)) {
                  onDeleteScene(scene.sceneNumber);
                }
              }}
              className="p-1.5 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 text-rose-300 hover:text-rose-100 border border-rose-800/50 transition-all"
              title={isAr ? 'حذف المشهد' : 'Delete scene'}
            >
              <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            </button>
          )}

          <button
            onClick={copyFullScene}
            className={`py-1.5 px-2.5 sm:px-3 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 active:scale-95 ${
              copiedField === 'fullScene'
                ? 'bg-emerald-600 text-white shadow-md'
                : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700/80'
            }`}
            title={isAr ? 'نسخ كافة تفاصيل المشهد' : 'Copy entire scene'}
          >
            {copiedField === 'fullScene' ? (
              <Check className="w-3.5 h-3.5 text-white" />
            ) : (
              <Copy className="w-3.5 h-3.5 text-purple-400" />
            )}
            <span className="hidden lg:inline">{copiedField === 'fullScene' ? (isAr ? 'تم النسخ!' : 'Copied Scene!') : (isAr ? 'نسخ المشهد' : 'Copy Scene')}</span>
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleToggle();
            }}
            className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors border border-slate-700/80"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4 text-purple-400" />
            ) : (
              <ChevronDown className="w-4 h-4 text-slate-400" />
            )}
          </button>
        </div>
      </div>

      {/* INLINE EDIT MODE FORM */}
      {isEditing && (
        <div className="p-4 sm:p-6 bg-slate-950/90 border-b border-amber-500/30 space-y-4 animate-fade-in">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-black uppercase text-amber-300 flex items-center gap-1.5">
              <Pencil className="w-4 h-4 text-amber-400" />
              <span>{isAr ? `تعديل تفاصيل المشهد #${scene.sceneNumber}` : `Edit Scene #${scene.sceneNumber}`}</span>
            </h4>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>{isAr ? 'إلغاء' : 'Cancel'}</span>
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                className="px-4 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-black shadow-lg flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isAr ? 'حفظ التغييرات' : 'Save Changes'}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            {/* Scene Description */}
            <div className="space-y-1">
              <label className="font-bold text-purple-300">{isAr ? 'وصف المشهد:' : 'Scene Description:'}</label>
              <textarea
                value={editData.sceneDescription}
                onChange={(e) => setEditData({ ...editData, sceneDescription: e.target.value })}
                rows={2}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Voiceover Script */}
            <div className="space-y-1">
              <label className="font-bold text-pink-300">{isAr ? 'التعليق الصوتي:' : 'Voiceover Script:'}</label>
              <textarea
                value={editData.voiceoverText}
                onChange={(e) => setEditData({ ...editData, voiceoverText: e.target.value })}
                rows={2}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Leonardo AI Prompt */}
            <div className="space-y-1 md:col-span-2">
              <label className="font-bold text-amber-300">{isAr ? 'مطالبة رسم الصورة (Leonardo Prompt):' : 'Leonardo AI Prompt:'}</label>
              <textarea
                value={editData.leonardoPrompt}
                onChange={(e) => setEditData({ ...editData, leonardoPrompt: e.target.value })}
                rows={2}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white font-mono text-[11px] focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Camera Angle */}
            <div className="space-y-1">
              <label className="font-bold text-indigo-300">{isAr ? 'زاوية الكاميرا:' : 'Camera Direction:'}</label>
              <input
                type="text"
                value={editData.cameraAngle || ''}
                onChange={(e) => setEditData({ ...editData, cameraAngle: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Animation Instructions */}
            <div className="space-y-1">
              <label className="font-bold text-cyan-300">{isAr ? 'تعليمات التحريك:' : 'Animation Instructions:'}</label>
              <input
                type="text"
                value={editData.animationInstructions || ''}
                onChange={(e) => setEditData({ ...editData, animationInstructions: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Sound Effects */}
            <div className="space-y-1">
              <label className="font-bold text-emerald-300">{isAr ? 'المؤثرات الصوتية:' : 'Sound Effects:'}</label>
              <input
                type="text"
                value={editData.soundEffects || ''}
                onChange={(e) => setEditData({ ...editData, soundEffects: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Background Music */}
            <div className="space-y-1">
              <label className="font-bold text-amber-300">{isAr ? 'الموسيقى الخلفية:' : 'Background Music:'}</label>
              <input
                type="text"
                value={editData.bgMusicSuggestion || ''}
                onChange={(e) => setEditData({ ...editData, bgMusicSuggestion: e.target.value })}
                className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2 text-white focus:outline-none focus:border-amber-400"
              />
            </div>
          </div>
        </div>
      )}

      {/* EXPANDABLE BODY CONTENT */}
      {isExpanded && (
        <div className="p-4 sm:p-6 space-y-5 animate-fade-in bg-slate-950/40">
          {/* 1. AI GENERATED SCENE IMAGE BLOCK */}
          <div className="bg-slate-950/80 p-4 rounded-3xl border border-purple-500/20 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-black uppercase tracking-wider text-amber-300 flex items-center gap-2">
                <Wand2 className="w-4 h-4 text-amber-400" />
                <span>
                  {isAr
                    ? `صورة المشهد (${scene.aspectRatio || '9:16'})`
                    : `AI Scene Illustration (${scene.aspectRatio || '9:16'})`}
                </span>
              </span>

              {imageUrl && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewImage &&
                      onPreviewImage(imageUrl, scene.sceneNumber, scene.sceneDescription, scene.voiceoverText)
                    }
                    className="py-1 px-2.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-purple-300 flex items-center gap-1 border border-slate-700/80 transition-all cursor-pointer"
                  >
                    <Maximize2 className="w-3 h-3 text-purple-400" />
                    <span className="hidden sm:inline">{isAr ? 'ملء الشاشة' : 'Fullscreen'}</span>
                  </button>

                  {onDownloadImage && (
                    <button
                      type="button"
                      onClick={() => onDownloadImage(imageUrl, scene.sceneNumber)}
                      className="py-1 px-2.5 rounded-lg text-xs font-bold bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 flex items-center gap-1 border border-purple-500/40 transition-all cursor-pointer"
                    >
                      <Download className="w-3 h-3 text-amber-300" />
                      <span className="hidden sm:inline">{isAr ? 'تحميل' : 'Download'}</span>
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* IMAGE PRESENTATION BOX WITH DYNAMIC ASPECT RATIO & PROGRESS BAR */}
            {isGenerating ? (
              /* Loading Skeleton Shimmer State with Progress */
              <div
                className={`w-full max-w-[320px] mx-auto rounded-2xl bg-gradient-to-b from-purple-950/40 via-slate-900/80 to-slate-950 border border-purple-500/40 flex flex-col items-center justify-center p-6 text-center space-y-3 relative overflow-hidden shadow-2xl ${
                  (scene.aspectRatio || '9:16') === '16:9'
                    ? 'aspect-[16/9] max-w-full'
                    : (scene.aspectRatio || '9:16') === '1:1'
                    ? 'aspect-square max-w-[280px]'
                    : 'aspect-[9/16] max-w-[260px]'
                }`}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-purple-500/10 to-transparent animate-pulse pointer-events-none" />
                <div className="p-3.5 rounded-full bg-purple-600/20 text-purple-300 border border-purple-500/30 animate-spin">
                  <Loader2 className="w-8 h-8 text-amber-300" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white animate-pulse">
                    {isAr ? 'جاري رسم المشهد بأسلوب الذكاء الاصطناعي...' : 'Crafting Scene Illustration...'}
                  </h4>
                  <p className="text-[11px] text-slate-400 mt-1">
                    {isAr ? `توليد بوضوح عالي (${scene.aspectRatio || '9:16'})` : `Generating ${scene.aspectRatio || '9:16'} high quality render`}
                  </p>
                </div>

                {/* Progress bar line */}
                <div className="w-3/4 bg-slate-800 h-1.5 rounded-full overflow-hidden border border-slate-700">
                  <div className="bg-gradient-to-r from-amber-400 to-pink-500 h-full w-2/3 animate-pulse rounded-full" />
                </div>
              </div>
            ) : imageUrl ? (
              /* Generated Image Display */
              <div
                className={`relative group w-full mx-auto rounded-2xl overflow-hidden border-2 border-purple-500/40 shadow-2xl bg-slate-950 transition-all ${
                  (scene.aspectRatio || '9:16') === '16:9'
                    ? 'aspect-[16/9] max-w-full'
                    : (scene.aspectRatio || '9:16') === '1:1'
                    ? 'aspect-square max-w-[280px]'
                    : 'aspect-[9/16] max-w-[260px]'
                }`}
              >
                <img
                  src={imageUrl}
                  alt={`Scene ${scene.sceneNumber} Animation`}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  referrerPolicy="no-referrer"
                />

                {/* Aspect Badge */}
                <span className="absolute top-2.5 left-2.5 bg-slate-950/80 backdrop-blur-md text-amber-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1 shadow">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  <span>{scene.aspectRatio || '9:16'} Render</span>
                </span>

                {/* Hover Action Overlay */}
                <div className="absolute inset-0 bg-slate-950/75 opacity-0 group-hover:opacity-100 transition-opacity backdrop-blur-sm flex flex-col items-center justify-center gap-2.5 p-4">
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewImage &&
                      onPreviewImage(imageUrl, scene.sceneNumber, scene.sceneDescription, scene.voiceoverText)
                    }
                    className="w-full py-2.5 px-3 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-all cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4 text-amber-300" />
                    <span>{isAr ? 'معاينة ملء الشاشة' : 'Full Screen Preview'}</span>
                  </button>

                  <div className="grid grid-cols-2 gap-2 w-full">
                    {onDownloadImage && (
                      <button
                        type="button"
                        onClick={() => onDownloadImage(imageUrl, scene.sceneNumber)}
                        className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1 border border-slate-700 active:scale-95 transition-all cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>{isAr ? 'تحميل' : 'Download'}</span>
                      </button>
                    )}

                    {onGenerateImage && (
                      <button
                        type="button"
                        onClick={() => onGenerateImage(scene.sceneNumber)}
                        className="py-2 px-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold text-xs flex items-center justify-center gap-1 border border-slate-700 active:scale-95 transition-all cursor-pointer"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>{isAr ? 'إعادة توليد' : 'Regenerate'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              /* Generate Image CTA Button */
              <div className="bg-slate-900/90 border border-dashed border-purple-500/30 rounded-2xl p-5 text-center space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-500 p-0.5 mx-auto shadow-lg shadow-purple-950/50 flex items-center justify-center">
                  <div className="w-full h-full bg-slate-950 rounded-[14px] flex items-center justify-center">
                    <Wand2 className="w-6 h-6 text-amber-300" />
                  </div>
                </div>

                <div>
                  <h4 className="text-xs sm:text-sm font-extrabold text-white">
                    {isAr ? 'توليد صورة المشهد بالذكاء الاصطناعي' : 'Generate AI Scene Illustration'}
                  </h4>
                  <p className="text-[11px] text-slate-400 max-w-sm mx-auto mt-0.5">
                    {isAr
                      ? 'إنشاء رسم كرتوني سينمائي عالي الدقة متناسق مع الشخصية بلمسة واحدة'
                      : 'Creates high quality render matching character consistency'}
                  </p>
                </div>

                {onGenerateImage && (
                  <button
                    onClick={() => onGenerateImage(scene.sceneNumber)}
                    className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white font-black text-xs shadow-lg shadow-purple-950/60 active:scale-95 transition-all inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Wand2 className="w-4 h-4 text-amber-300" />
                    <span>{isAr ? 'توليد الصورة الآن' : 'Generate Image'}</span>
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-pulse" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* 2. SCENE SUMMARY SECTION */}
          <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800/80 relative space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-purple-300 flex items-center gap-2">
                <FileText className="w-4 h-4 text-purple-400" />
                <span>{isAr ? 'ملخص المشهد' : 'Scene Summary'}</span>
              </span>
              <button
                onClick={() =>
                  copyWithFeedback(
                    scene.sceneDescription,
                    isAr ? `ملخص المشهد ${scene.sceneNumber}` : `Scene ${scene.sceneNumber} Summary`,
                    'desc'
                  )
                }
                className={`py-1 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all ${
                  copiedField === 'desc'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700'
                }`}
              >
                {copiedField === 'desc' ? <Check className="w-3 h-3 text-white" /> : <Copy className="w-3 h-3 text-purple-400" />}
                <span>{copiedField === 'desc' ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy')}</span>
              </button>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed dir-auto bg-slate-900/60 p-3 rounded-xl border border-slate-800/60">
              {scene.sceneDescription}
            </p>
          </div>

          {/* 3. LEONARDO AI PROMPT & VOICEOVER GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* Leonardo AI Image Prompt Block */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-amber-500/25 relative flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-2">
                    <Image className="w-4 h-4 text-amber-400" />
                    <span>Leonardo AI Image Prompt</span>
                  </span>
                  <span className="text-[10px] bg-amber-500/10 text-amber-300 px-2 py-0.5 rounded-md border border-amber-500/20 font-mono font-bold">
                    English
                  </span>
                </div>
                <p className="text-xs text-slate-300 font-mono leading-relaxed break-words bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 select-all min-h-[70px]">
                  {scene.leonardoPrompt}
                </p>
              </div>

              <button
                onClick={() =>
                  copyWithFeedback(
                    scene.leonardoPrompt,
                    isAr ? `مطالبة ليوناردو للمشهد ${scene.sceneNumber}` : `Scene ${scene.sceneNumber} Leonardo Prompt`,
                    'prompt'
                  )
                }
                className={`w-full py-2.5 px-3 rounded-xl text-xs font-black flex items-center justify-center gap-2 transition-all active:scale-95 ${
                  copiedField === 'prompt'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30'
                }`}
              >
                {copiedField === 'prompt' ? (
                  <>
                    <Check className="w-4 h-4 text-white" />
                    <span>{isAr ? 'تم نسخ المطالبة!' : 'Copied Leonardo Prompt!'}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>{isAr ? 'نسخ مطالبة الصورة' : 'Copy Leonardo Prompt'}</span>
                  </>
                )}
              </button>
            </div>

            {/* Voiceover Script Block */}
            <div className="bg-slate-950/80 p-4 rounded-2xl border border-pink-500/25 relative flex flex-col justify-between space-y-3">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-pink-300 flex items-center gap-2">
                    <Mic className="w-4 h-4 text-pink-400" />
                    <span>{isAr ? 'نص التعليق الصوتي' : 'Voice-over Script'}</span>
                  </span>
                  <span className="text-[10px] bg-pink-500/10 text-pink-300 px-2 py-0.5 rounded-md border border-pink-500/20 font-bold">
                    {language.toUpperCase()}
                  </span>
                </div>
                <p className="text-xs sm:text-sm text-slate-100 leading-relaxed bg-slate-900/80 p-3 rounded-xl border border-slate-800/80 dir-auto italic min-h-[70px]">
                  "{scene.voiceoverText}"
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={toggleVoiceoverSpeech}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                    isPlaying
                      ? 'bg-pink-600 text-white animate-pulse'
                      : 'bg-slate-800 hover:bg-slate-700 text-pink-300 border border-slate-700/80'
                  }`}
                >
                  {isPlaying ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span>{isAr ? 'إيقاف' : 'Stop'}</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3.5 h-3.5 text-pink-400" />
                      <span>{isAr ? 'استماع' : 'Listen'}</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() =>
                    copyWithFeedback(
                      scene.voiceoverText,
                      isAr ? `نص الصوت للمشهد ${scene.sceneNumber}` : `Scene ${scene.sceneNumber} Voiceover`,
                      'vo'
                    )
                  }
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                    copiedField === 'vo'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-pink-500/15 hover:bg-pink-500/25 text-pink-300 border border-pink-500/30'
                  }`}
                >
                  {copiedField === 'vo' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-white" />
                      <span>{isAr ? 'تم النسخ' : 'Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isAr ? 'نسخ النص' : 'Copy Script'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* 4. PRODUCTION & CINEMATOGRAPHY GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            {/* Camera Angle */}
            <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-cyan-300 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Camera Angle</span>
                  </span>
                  <button
                    onClick={() =>
                      copyWithFeedback(
                        scene.cameraAngle || 'Medium Shot',
                        isAr ? 'زاوية الكاميرا' : 'Camera Angle',
                        'camera'
                      )
                    }
                    className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    {copiedField === 'camera' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-cyan-400" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-200 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60 mt-1">
                  {scene.cameraAngle || 'Medium Cinematic Tracking Shot'}
                </p>
              </div>
            </div>

            {/* Animation Instructions */}
            <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-purple-300 flex items-center gap-1.5">
                    <Clapperboard className="w-3.5 h-3.5 text-purple-400" />
                    <span>Animation Instructions</span>
                  </span>
                  <button
                    onClick={() =>
                      copyWithFeedback(
                        scene.animationInstructions || 'Character movement',
                        isAr ? 'تعليمات التحريك' : 'Animation Instructions',
                        'anim'
                      )
                    }
                    className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    {copiedField === 'anim' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-purple-400" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-200 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60 mt-1">
                  {scene.animationInstructions || 'Smooth character motion and facial expressions'}
                </p>
              </div>
            </div>

            {/* Sound Effects */}
            <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-emerald-300 flex items-center gap-1.5">
                    <Headphones className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Sound Effects</span>
                  </span>
                  <button
                    onClick={() =>
                      copyWithFeedback(
                        scene.soundEffects || 'Soft ambient audio',
                        isAr ? 'المؤثرات الصوتية' : 'Sound Effects',
                        'sfx'
                      )
                    }
                    className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    {copiedField === 'sfx' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-emerald-400" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-200 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60 mt-1">
                  {scene.soundEffects || 'Soft ambient breeze, cheerful bird chirps'}
                </p>
              </div>
            </div>

            {/* Background Music Suggestion */}
            <div className="bg-slate-950/80 p-3 rounded-2xl border border-slate-800/80 space-y-1.5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold text-amber-300 flex items-center gap-1.5">
                    <Music className="w-3.5 h-3.5 text-amber-400" />
                    <span>Background Music</span>
                  </span>
                  <button
                    onClick={() =>
                      copyWithFeedback(
                        scene.bgMusicSuggestion || 'Whimsical acoustic melody',
                        isAr ? 'الموسيقى الخلفية' : 'Background Music',
                        'music'
                      )
                    }
                    className="p-1 rounded bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white"
                  >
                    {copiedField === 'music' ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3 text-amber-400" />
                    )}
                  </button>
                </div>
                <p className="text-xs text-slate-200 bg-slate-900/60 p-2 rounded-xl border border-slate-800/60 mt-1">
                  {scene.bgMusicSuggestion || 'Upbeat acoustic guitar & whimsical flute'}
                </p>
              </div>
            </div>
          </div>

          {/* 5. ON-SCREEN TEXT OVERLAY BLOCK */}
          {scene.onScreenText && (
            <div className="bg-slate-950/80 p-3.5 rounded-2xl border border-slate-800/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Type className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="text-xs font-bold text-slate-400 shrink-0">
                  {isAr ? 'النص الظاهر على الشاشة:' : 'Text Shown On Screen:'}
                </span>
                <span className="text-xs font-extrabold text-indigo-300 bg-indigo-500/10 px-2.5 py-1 rounded-xl border border-indigo-500/20 truncate">
                  "{scene.onScreenText}"
                </span>
              </div>

              <button
                onClick={() =>
                  copyWithFeedback(
                    scene.onScreenText,
                    isAr ? 'النص الظاهر على الشاشة' : 'On-screen text',
                    'screenText'
                  )
                }
                className={`py-1 px-2.5 rounded-lg text-xs font-semibold flex items-center gap-1 shrink-0 transition-all ${
                  copiedField === 'screenText'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700'
                }`}
              >
                {copiedField === 'screenText' ? (
                  <Check className="w-3 h-3 text-white" />
                ) : (
                  <Copy className="w-3 h-3 text-indigo-400" />
                )}
                <span>{copiedField === 'screenText' ? (isAr ? 'تم' : 'Copied') : (isAr ? 'نسخ' : 'Copy')}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

