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

export const imageUrl = (file: string) => `${import.meta.env.BASE_URL}images/${file}`;

export function ResponsivePicture({
  srcBase,
  mobileSrcBase,
  alt,
  className,
  sizes = '100vw',
  priority = 'normal',
  lazy = false,
  width,
  height,
}: ResponsivePictureProps) {
  const set = (name: string, md: number, lg: number) =>
    `${imageUrl(name + '-md.webp')} ${md}w, ${imageUrl(name + '-lg.webp')} ${lg}w`;
  const portrait = '(max-aspect-ratio: 1/1)';
  return (
    <picture>
      {mobileSrcBase && (
        <>
          <source
            media={portrait}
            type="image/webp"
            srcSet={set(mobileSrcBase, 560, 941)}
            sizes="100vw"
          />
          <source media={portrait} type="image/jpeg" srcSet={imageUrl(mobileSrcBase + '-lg.jpg')} />
        </>
      )}
      <source
        type="image/webp"
        srcSet={mobileSrcBase ? set(srcBase, 960, 1672) : set(srcBase, 800, width ?? 1344)}
        sizes={sizes}
      />
      <img
        src={imageUrl(srcBase + '-lg.jpg')}
        alt={alt}
        className={className}
        width={width}
        height={height}
        decoding={priority === 'high' ? 'sync' : 'async'}
        loading={lazy && priority !== 'high' ? 'lazy' : 'eager'}
        fetchPriority={priority === 'normal' ? undefined : priority}
      />
    </picture>
  );
}
