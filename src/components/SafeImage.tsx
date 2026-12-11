import { useState } from 'react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackText?: string;
}

export function SafeImage({
  src,
  alt,
  className = '',
  fallbackIcon = 'image',
  fallbackText,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-primary-95 dark:bg-dark-surface-container-high text-light-primary dark:text-dark-primary ${className}`}
      >
        <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
          {fallbackIcon}
        </span>
        {fallbackText && (
          <span className="font-body text-label-sm mt-0.5 px-1 truncate max-w-full">
            {fallbackText}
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
