import React from 'react';

interface SkeletonLoaderProps {
  type?: 'card' | 'story' | 'video' | 'text' | 'avatar';
  count?: number;
  className?: string;
}

export const SkeletonLoader: React.FC<SkeletonLoaderProps> = ({
  type = 'card',
  count = 1,
  className = '',
}) => {
  const items = Array.from({ length: count });

  if (type === 'text') {
    return (
      <div className={`space-y-2.5 ${className}`}>
        {items.map((_, i) => (
          <div
            key={i}
            className="h-4 shimmer-skeleton rounded-md bg-slate-800/60"
            style={{ width: i % 2 === 0 ? '100%' : '80%' }}
          />
        ))}
      </div>
    );
  }

  if (type === 'avatar') {
    return (
      <div className={`flex items-center space-x-3 ${className}`}>
        <div className="w-10 h-10 rounded-full shimmer-skeleton bg-slate-800/60 shrink-0" />
        <div className="flex-1 space-y-1.5">
          <div className="h-3.5 w-24 shimmer-skeleton rounded bg-slate-800/60" />
          <div className="h-3 w-16 shimmer-skeleton rounded bg-slate-800/60" />
        </div>
      </div>
    );
  }

  if (type === 'story') {
    return (
      <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 ${className}`}>
        {items.map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-4 space-y-4 shadow-lg overflow-hidden"
          >
            <div className="w-full h-48 rounded-xl shimmer-skeleton bg-slate-800/80" />
            <div className="space-y-2">
              <div className="h-5 w-3/4 shimmer-skeleton rounded-lg bg-slate-800/80" />
              <div className="h-4 w-full shimmer-skeleton rounded bg-slate-800/50" />
              <div className="h-4 w-5/6 shimmer-skeleton rounded bg-slate-800/50" />
            </div>
            <div className="flex items-center justify-between pt-2">
              <div className="h-8 w-24 shimmer-skeleton rounded-xl bg-slate-800/80" />
              <div className="h-8 w-8 shimmer-skeleton rounded-full bg-slate-800/80" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (type === 'video') {
    return (
      <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 ${className}`}>
        {items.map((_, i) => (
          <div
            key={i}
            className="rounded-2xl border border-slate-800 bg-slate-900/60 p-3 space-y-3 shadow-lg"
          >
            <div className="w-full aspect-[9/16] rounded-xl shimmer-skeleton bg-slate-800/80" />
            <div className="h-4 w-2/3 shimmer-skeleton rounded bg-slate-800/70" />
            <div className="flex justify-between items-center">
              <div className="h-3 w-16 shimmer-skeleton rounded bg-slate-800/50" />
              <div className="h-3 w-12 shimmer-skeleton rounded bg-slate-800/50" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className={`space-y-4 ${className}`}>
      {items.map((_, i) => (
        <div
          key={i}
          className="p-5 rounded-2xl border border-slate-800 bg-slate-900/60 shimmer-skeleton space-y-3"
        >
          <div className="h-5 w-1/3 rounded bg-slate-800/80" />
          <div className="h-4 w-full rounded bg-slate-800/50" />
        </div>
      ))}
    </div>
  );
};
