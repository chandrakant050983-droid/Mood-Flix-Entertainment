import { useState } from "react";

interface SafeArtworkProps {
  src?: string;
  alt: string;
  title?: string;
  subtitle?: string;
  className?: string;
  variant?: "poster" | "avatar";
}

export function SafeArtwork({
  src,
  alt,
  title,
  subtitle,
  className = "",
  variant = "poster",
}: SafeArtworkProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    if (variant === "avatar") {
      return (
        <div
          aria-label={alt}
          className={`flex items-center justify-center bg-light-primary text-light-on-primary font-headline text-label-md select-none ${className}`}
        >
          RP
        </div>
      );
    }

    return (
      <div
        role="img"
        aria-label={alt}
        className={`relative overflow-hidden flex flex-col items-start justify-end p-gutter-md bg-gradient-to-br from-light-surface-container-high via-light-surface-variant to-light-primary/15 dark:from-dark-surface-container-high dark:via-dark-surface-container dark:to-dark-primary/20 ${className}`}
      >
        <span
          className="material-symbols-outlined text-[28px] text-light-primary/70 dark:text-dark-primary/80 mb-auto"
          aria-hidden="true"
        >
          movie_filter
        </span>
        {title && (
          <div className="min-w-0 w-full">
            <span className="font-headline text-title-md text-light-on-surface dark:text-dark-on-surface block truncate">
              {title}
            </span>
            {subtitle && (
              <span className="font-body text-body-sm text-light-on-surface-variant dark:text-dark-on-surface-variant block truncate">
                {subtitle}
              </span>
            )}
          </div>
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
