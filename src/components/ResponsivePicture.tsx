import React from 'react';

interface ResponsivePictureProps {
  srcBase: string;
  mobileSrcBase?: string;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: 'high' | 'low' | 'normal';
  lazy?: boolean;
  width?: number;
  height?: number;
}

/**
 * Renders responsive WebP + JPEG <picture> sources with explicit priority and lazy-loading rules
 * following Modern Web Guidance (never combine fetchpriority="high" with loading="lazy").
 */
export const ResponsivePicture: React.FC<ResponsivePictureProps> = ({
  srcBase,
  mobileSrcBase,
  alt,
  className,
  sizes = '100vw',
  priority = 'normal',
  lazy = false,
  width,
  height,
}) => {
  const fetchPriorityAttr =
    priority === 'high' ? 'high' : priority === 'low' ? 'low' : undefined;
  const shouldLazy = priority === 'high' ? false : lazy;

  return (
    <picture>
      {mobileSrcBase && (
        <source
          media="(max-width: 767px)"
          type="image/webp"
          srcSet={`/images/${mobileSrcBase}-md.webp 540w, /images/${mobileSrcBase}-lg.webp 720w`}
          sizes="100vw"
        />
      )}
      <source
        type="image/webp"
        srcSet={`/images/${srcBase}-md.webp 800w, /images/${srcBase}-lg.webp 1400w`}
        sizes={sizes}
      />
      <img
        src={`/images/${srcBase}-lg.jpg`}
        alt={alt}
        className={className}
        width={width}
        height={height}
        decoding={priority === 'high' ? 'sync' : 'async'}
        loading={shouldLazy ? 'lazy' : undefined}
        fetchPriority={fetchPriorityAttr}
      />
    </picture>
  );
};
