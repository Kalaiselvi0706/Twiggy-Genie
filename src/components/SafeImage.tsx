import { useState } from 'react';
import { Utensils } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
}

export function SafeImage({ src, alt, className = '', fallbackLabel }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-sage-tint via-surface-card-elevated to-terracotta-tint text-light-primary select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-5 h-5 opacity-70" aria-hidden="true" />
        {fallbackLabel && (
          <span className="mt-1 px-2 text-center text-[11px] font-medium text-light-on-surface-variant line-clamp-1">
            {fallbackLabel}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
