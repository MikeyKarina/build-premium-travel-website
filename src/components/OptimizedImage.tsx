import { useEffect, useMemo, useRef, useState, type ImgHTMLAttributes } from 'react';

interface OptimizedImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src: string;
  alt: string;
  priority?: boolean;
}

function responsiveSourceSet(source: string): string | undefined {
  try {
    const url = new URL(source);
    const pexels = url.hostname === 'images.pexels.com';
    const unsplash = url.hostname === 'images.unsplash.com';
    if (!pexels && !unsplash) return undefined;
    const width = Number(url.searchParams.get('w')) || 1200;
    const height = Number(url.searchParams.get('h'));
    return [480, 800, 1200, 1600, 2000].map((size) => {
      const variant = new URL(url);
      variant.searchParams.set('w', String(size));
      if (pexels && height) variant.searchParams.set('h', String(Math.round(height * size / width)));
      if (unsplash) variant.searchParams.set('q', '78');
      return `${variant.href} ${size}w`;
    }).join(', ');
  } catch {
    return undefined;
  }
}

export function OptimizedImage({ src, alt, className = '', priority, onLoad, onError, sizes, loading, ...props }: OptimizedImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  const hero = priority || src.endsWith('brand-mark.svg') || className.includes('animate-kenburns');
  const srcSet = useMemo(() => responsiveSourceSet(src), [src]);

  useEffect(() => {
    setFailed(false);
    setLoaded(ref.current?.complete === true && (ref.current.naturalWidth ?? 0) > 0);
  }, [src]);

  return (
    <img
      {...props}
      ref={ref}
      src={failed ? `${import.meta.env.BASE_URL}image-fallback.svg` : src}
      srcSet={failed ? undefined : srcSet}
      sizes={sizes ?? (hero ? '100vw' : '(max-width: 640px) 94vw, (max-width: 1024px) 50vw, 33vw')}
      alt={failed ? 'Travel image unavailable' : alt}
      loading={hero ? 'eager' : loading ?? 'lazy'}
      fetchPriority={hero ? 'high' : undefined}
      decoding="async"
      className={`${className} ${loaded ? 'image-loaded' : 'image-loading'}`}
      onLoad={(event) => { setLoaded(true); onLoad?.(event); }}
      onError={(event) => { if (!failed) { setFailed(true); setLoaded(false); } onError?.(event); }}
    />
  );
}