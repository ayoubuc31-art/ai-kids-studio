import React, { useEffect } from 'react';
import { X, Download, RefreshCw, Sparkles, Volume2, Maximize2 } from 'lucide-react';
import { Language } from '../types';

interface ImagePreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  sceneNumber: number;
  storyTitle?: string;
  description?: string;
  voiceoverText?: string;
  language?: Language;
  onDownload?: () => void;
  onRegenerate?: () => void;
  isRegenerating?: boolean;
}

export const ImagePreviewModal: React.FC<ImagePreviewModalProps> = ({
  isOpen,
  onClose,
  imageUrl,
  sceneNumber,
  storyTitle = 'Kids Story',
  description,
  voiceoverText,
  language = 'en',
  onDownload,
  onRegenerate,
  isRegenerating = false,
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    if (isOpen) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'auto';
    };
  }, [isOpen, onClose]);

  if (!isOpen || !imageUrl) return null;

  const isAr = language === 'ar';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 backdrop-blur-xl animate-fade-in">
      {/* Click outside backdrop */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Main Container */}
      <div className="relative z-10 bg-slate-900 border border-purple-500/30 rounded-3xl max-w-4xl w-full max-h-[92vh] overflow-hidden shadow-2xl flex flex-col md:flex-row">
        {/* Close Button Top Right */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 z-20 p-2.5 rounded-full bg-slate-950/80 hover:bg-slate-800 text-slate-300 hover:text-white transition-all border border-slate-700/80 shadow-lg"
          title={isAr ? 'إغلاق' : 'Close Preview'}
        >
          <X className="w-5 h-5" />
        </button>

        {/* IMAGE CONTAINER (9:16 Portrait Box) */}
        <div className="relative flex-1 bg-black/80 flex items-center justify-center p-4 min-h-[360px] md:min-h-[520px]">
          <div className="relative aspect-[9/16] h-full max-h-[75vh] w-auto rounded-2xl overflow-hidden border border-purple-500/30 shadow-2xl flex items-center justify-center bg-slate-950">
            <img
              src={imageUrl}
              alt={`Scene ${sceneNumber} Pixar 3D Animation`}
              className="w-full h-full object-cover rounded-2xl"
              referrerPolicy="no-referrer"
            />

            {/* Badge overlay top left */}
            <span className="absolute top-3 left-3 bg-slate-950/80 backdrop-blur-md text-amber-300 text-xs font-black px-3 py-1 rounded-full border border-amber-500/30 shadow-lg flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              <span>Scene #{sceneNumber} • 9:16 Pixar 3D</span>
            </span>
          </div>
        </div>

        {/* SIDE PANELS FOR SCENE DETAILS & ACTIONS */}
        <div className="w-full md:w-80 p-5 sm:p-6 bg-slate-900/95 flex flex-col justify-between border-t md:border-t-0 md:border-l border-slate-800 space-y-4 overflow-y-auto max-h-[40vh] md:max-h-none">
          <div className="space-y-4">
            {/* Header Title */}
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-400 block mb-1">
                {isAr ? `مشهد رقم #${sceneNumber}` : `Scene #${sceneNumber} Fullscreen Preview`}
              </span>
              <h3 className="text-lg font-black text-white dir-auto">
                {storyTitle}
              </h3>
            </div>

            {/* Scene Description */}
            {description && (
              <div className="space-y-1.5 bg-slate-950/80 p-3 rounded-2xl border border-slate-800">
                <span className="text-[11px] font-extrabold text-slate-400 block">
                  {isAr ? 'وصف المشهد:' : 'Scene Description:'}
                </span>
                <p className="text-xs text-slate-200 leading-relaxed dir-auto">
                  {description}
                </p>
              </div>
            )}

            {/* Voiceover Script */}
            {voiceoverText && (
              <div className="space-y-1.5 bg-pink-950/20 p-3 rounded-2xl border border-pink-500/20">
                <span className="text-[11px] font-extrabold text-pink-300 flex items-center gap-1">
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>{isAr ? 'التعليق الصوتي:' : 'Voiceover Script:'}</span>
                </span>
                <p className="text-xs text-slate-100 italic leading-relaxed dir-auto">
                  "{voiceoverText}"
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons: Download & Regenerate */}
          <div className="space-y-2.5 pt-2">
            {onDownload && (
              <button
                onClick={onDownload}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-black text-xs flex items-center justify-center gap-2 shadow-lg shadow-purple-950/50 active:scale-95 transition-all cursor-pointer"
              >
                <Download className="w-4 h-4 text-amber-300" />
                <span>{isAr ? 'تحميل الصورة (9:16)' : 'Download Image (9:16)'}</span>
              </button>
            )}

            {onRegenerate && (
              <button
                onClick={onRegenerate}
                disabled={isRegenerating}
                className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center justify-center gap-2 border border-slate-700/80 active:scale-95 transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 text-amber-400 ${isRegenerating ? 'animate-spin' : ''}`} />
                <span>{isRegenerating ? (isAr ? 'جاري التوليد...' : 'Regenerating...') : (isAr ? 'إعادة توليد الصورة' : 'Regenerate Image')}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
