import React, { useEffect, useRef, useState } from "react";

interface LazySectionProps {
  children: React.ReactNode;
  /** Minimum height reserved before the section enters the viewport (prevents CLS). */
  minHeight?: number | string;
  /** Root margin for IntersectionObserver so content mounts smoothly before visible. */
  rootMargin?: string;
  /** Optional skeleton shown while offscreen. */
  fallback?: React.ReactNode;
  className?: string;
  /** Render immediately without waiting for intersection (e.g. above-the-fold sections). */
  eager?: boolean;
}

/**
 * Defers mounting of below-the-fold sections (and their child <img> requests)
 * until the user scrolls within `rootMargin` of the viewport.
 */
const LazySection: React.FC<LazySectionProps> = ({
  children,
  minHeight = 320,
  rootMargin = "320px 0px",
  fallback,
  className,
  eager = false,
}) => {
  const [visible, setVisible] = useState(
    eager || typeof IntersectionObserver === "undefined",
  );
  const hostRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (visible || !hostRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );

    observer.observe(hostRef.current);
    return () => observer.disconnect();
  }, [visible, rootMargin]);

  if (visible) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div
      ref={hostRef}
      className={className}
      style={{ minHeight: typeof minHeight === "number" ? `${minHeight}px` : minHeight }}
    >
      {fallback ?? null}
    </div>
  );
};

export default LazySection;
