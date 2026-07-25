import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';

interface OfflineIndicatorProps {
  isAr?: boolean;
}

export const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ isAr = false }) => {
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  const [showRestored, setShowRestored] = useState<boolean>(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowRestored(true);
      const timer = setTimeout(() => setShowRestored(false), 3000);
      return () => clearTimeout(timer);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowRestored(false);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (isOnline && !showRestored) return null;

  return (
    <div
      className={`fixed top-4 left-1/2 -translate-x-1/2 z-50 transition-all duration-300 ${
        !isOnline
          ? 'bg-amber-500/90 text-amber-950 shadow-amber-500/20'
          : 'bg-emerald-500/90 text-emerald-950 shadow-emerald-500/20'
      } backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-white/20 flex items-center space-x-2 text-xs font-semibold tracking-wide`}
      role="status"
      aria-live="polite"
    >
      {!isOnline ? (
        <>
          <WifiOff className="w-4 h-4 animate-pulse shrink-0" />
          <span>
            {isAr
              ? 'أنت تعمل دون اتصال بالإنترنت. البيانات محفوظة محلياً.'
              : 'You are offline. Saved content remains accessible.'}
          </span>
        </>
      ) : (
        <>
          <RefreshCw className="w-4 h-4 animate-spin shrink-0" />
          <span>{isAr ? 'تم استعادة الاتصال بالإنترنت! 🚀' : 'Internet Connection Restored! 🚀'}</span>
        </>
      )}
    </div>
  );
};
