import React, { useState, useEffect } from 'react';
import { ImageOff } from 'lucide-react';

interface CachedImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src: string;
  alt: string;
  fallbackSrc?: string;
  className?: string;
  aspectRatio?: string;
}

export const CachedImage: React.FC<CachedImageProps> = ({
  src,
  alt,
  fallbackSrc = 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?auto=format&fit=crop&w=600&q=80',
  className = '',
  aspectRatio,
  ...props
}) => {
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const [currentSrc, setCurrentSrc] = useState(src);

  useEffect(() => {
    setLoaded(false);
    setError(false);
    setCurrentSrc(src);
  }, [src]);

  const handleError = () => {
    if (currentSrc !== fallbackSrc) {
      setCurrentSrc(fallbackSrc);
    } else {
      setError(true);
    }
  };

  return (
    <div className={`relative overflow-hidden bg-slate-900/80 ${className}`} style={{ aspectRatio }}>
      {!loaded && !error && (
        <div className="absolute inset-0 shimmer-skeleton bg-slate-800/80 z-10" />
      )}

      {error ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-3 bg-slate-900 text-slate-500 text-xs text-center">
          <ImageOff className="w-6 h-6 mb-1 opacity-50" />
          <span>Image preview unavailable</span>
        </div>
      ) : (
        <img
          src={currentSrc}
          alt={alt}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={handleError}
          className={`w-full h-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
          {...props}
        />
      )}
    </div>
  );
};
