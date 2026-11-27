import { useState } from "react";

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  fallbackIcon?: string;
  fallbackLabel?: string;
  fallbackClassName?: string;
}

export function ImageWithFallback({
  src,
  alt,
  className = "",
  fallbackIcon = "person",
  fallbackLabel,
  fallbackClassName = "bg-surface-container text-primary",
}: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center ${fallbackClassName} ${className}`}
      >
        <span className="material-symbols-outlined text-2xl">{fallbackIcon}</span>
        {fallbackLabel && (
          <span className="text-[11px] font-bold mt-0.5 truncate max-w-full px-1">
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
