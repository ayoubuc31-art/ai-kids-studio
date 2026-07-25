import React from 'react';
import { X, History, Trash2, ArrowRight, BookOpen, Clock, Sparkles } from 'lucide-react';
import { StoryProject, Language } from '../types';

interface HistoryDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  stories: StoryProject[];
  onSelectStory: (story: StoryProject) => void;
  onClearHistory: () => void;
  onDeleteStory: (id: string) => void;
  currentLang: Language;
}

export const HistoryDrawer: React.FC<HistoryDrawerProps> = ({
  isOpen,
  onClose,
  stories,
  onSelectStory,
  onClearHistory,
  onDeleteStory,
  currentLang,
}) => {
  if (!isOpen) return null;

  const isAr = currentLang === 'ar';

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/80 backdrop-blur-sm transition-all animate-fade-in">
      <div className="w-full max-w-md bg-slate-900 border-l border-slate-800 h-full flex flex-col shadow-2xl p-4 sm:p-6 overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-purple-500/15 border border-purple-500/30 text-purple-400 flex items-center justify-center">
              <History className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isAr ? 'القصص المحفوظة' : 'Saved Stories History'}
              </h3>
              <p className="text-xs text-slate-400">
                {stories.length} {isAr ? 'قصة تم إنشاؤها' : 'stories created'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {stories.length > 0 && (
              <button
                onClick={onClearHistory}
                className="p-2 rounded-xl bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 transition-all"
                title={isAr ? 'مسح السجل' : 'Clear All'}
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition-all"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Story List */}
        <div className="flex-1 overflow-y-auto py-4 space-y-3 pr-1">
          {stories.length === 0 ? (
            <div className="text-center py-12 text-slate-500 space-y-3">
              <BookOpen className="w-12 h-12 mx-auto text-slate-700 stroke-1" />
              <p className="text-sm font-medium">
                {isAr ? 'لا توجد قصص محفوظة بعد' : 'No saved stories yet'}
              </p>
              <p className="text-xs text-slate-600">
                {isAr ? 'قم بإنشاء قصتك الأولى وستحفظ هنا تلقائياً' : 'Generate your first story and it will be saved here automatically'}
              </p>
            </div>
          ) : (
            stories.map((story) => (
              <div
                key={story.id}
                className="bg-slate-950/80 border border-slate-800 hover:border-purple-500/40 rounded-2xl p-3.5 transition-all group relative space-y-2"
              >
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-xs sm:text-sm font-bold text-slate-100 line-clamp-1 dir-auto">
                    {story.storyTitle}
                  </h4>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteStory(story.id);
                    }}
                    className="opacity-60 hover:opacity-100 p-1 rounded-lg hover:bg-red-500/20 text-red-400 transition-all"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-xs text-slate-400 line-clamp-2 dir-auto">
                  {story.fullStory}
                </p>

                <div className="flex items-center justify-between pt-2 border-t border-slate-900 text-[11px] text-slate-500">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3 h-3 text-purple-400" />
                    {new Date(story.createdAt).toLocaleDateString()}
                  </span>
                  <span className="bg-purple-950/60 text-purple-300 px-2 py-0.5 rounded-md border border-purple-500/20 font-semibold">
                    {story.storyLength} {isAr ? 'مشاهد' : 'Scenes'} ({story.language.toUpperCase()})
                  </span>
                </div>

                <button
                  onClick={() => {
                    onSelectStory(story);
                    onClose();
                  }}
                  className="w-full mt-2 py-2 px-3 rounded-xl bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30 font-semibold text-xs transition-all flex items-center justify-center gap-1.5"
                >
                  <span>{isAr ? 'عرض القصة' : 'Open Story'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
