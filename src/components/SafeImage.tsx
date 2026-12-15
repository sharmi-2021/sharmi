import { useEffect, useState, type ImgHTMLAttributes } from "react";

/** Static placeholder in /public, used when any photo URL is missing or broken. */
export const PHOTO_PLACEHOLDER = "/brand/photo-placeholder.svg";

/** An <img> that never shows a broken-image icon: it swaps to a fallback, then to the placeholder. */
export function SafeImage({ src, fallback = PHOTO_PLACEHOLDER, ...props }: ImgHTMLAttributes<HTMLImageElement> & { src?: string; fallback?: string }) {
  const [current, setCurrent] = useState(src || fallback);
  useEffect(() => setCurrent(src || fallback), [src, fallback]);
  return (
    <img
      {...props}
      src={current}
      onError={() => setCurrent((c) => (c === fallback ? (fallback === PHOTO_PLACEHOLDER ? c : PHOTO_PLACEHOLDER) : fallback))}
    />
  );
}
