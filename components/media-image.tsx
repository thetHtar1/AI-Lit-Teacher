"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";

export function MediaImage({
  imageKey,
  alt,
  className,
}: {
  imageKey?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [imageKey]);

  if (!imageKey) return null;

  if (failed) {
    return (
      <div
        className={cx("flex h-full w-full items-center justify-center bg-paper-deep text-sm text-ink-soft", className)}
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        Image unavailable
      </div>
    );
  }

  const src = `/api/media/${imageKey.split("/").map(encodeURIComponent).join("/")}`;
  return <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}
