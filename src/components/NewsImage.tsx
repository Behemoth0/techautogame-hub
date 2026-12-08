'use client';
import { useState } from 'react';
import { getArticleImage } from '@/lib/article-images';
import type { Locale } from '@/lib/locale';

export interface ImageArticle {
  title: string;
  category: string;
  image?: string;
  imageCredit?: string;
  imageSource?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imageCaptionEn?: string;
  imageCaptionUk?: string;
  imageIllustrative?: boolean;
  imageFit?: string;
}

export default function NewsImage({ article, lang, variant = 'card' }: {
  article: ImageArticle; lang: Locale; variant?: 'card' | 'hero' | 'featured';
}) {
  const info = getArticleImage(article);
  const [failedSource, setFailedSource] = useState<string | null>(null);
  const failed = failedSource === info.image;
  const caption = failed
    ? (lang === 'uk' ? 'Обкладинка TechAutoGame' : 'TechAutoGame cover')
    : (lang === 'uk' ? info.imageCaptionUk : info.imageCaptionEn);
  return (
    <figure className={`news-image news-image-${variant}`} style={{ margin: 0, minWidth: 0 }}>
      <img
        src={failed ? '/images/news-fallback.svg' : info.image}
        alt={caption}
        loading={variant === 'card' ? 'lazy' : 'eager'}
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailedSource(info.image)}
        style={{
          display: 'block', width: '100%', height: variant === 'card' ? '220px' : variant === 'featured' ? '100%' : 'auto',
          maxHeight: variant === 'hero' ? '560px' : undefined,
          minHeight: variant === 'featured' ? '320px' : undefined,
          objectFit: info.imageFit === 'contain' ? 'contain' : 'cover',
          background: info.imageFit === 'contain' ? '#f1f3f8' : '#161c26',
          padding: info.imageFit === 'contain' ? '2rem' : undefined,
        }}
      />
      <figcaption style={{ padding: '0.5rem 0.85rem', fontSize: '0.7rem', lineHeight: 1.5, color: 'var(--text-secondary)', background: 'var(--bg-card)' }}>
        {variant === 'hero' ? <>
          {caption}{' '}
          {!failed && <>
            {lang === 'uk' ? 'Автор: ' : 'Credit: '}{info.imageCredit}.{' '}
            <a href={info.imageSource} target="_blank" rel="noopener noreferrer">{lang === 'uk' ? 'Джерело' : 'Source'}</a>{' · '}
            <a href={info.imageLicenseUrl} target="_blank" rel="noopener noreferrer">{info.imageLicense}</a>
          </>}
        </> : <span title={!failed ? `${info.imageCredit} · ${info.imageLicense}` : caption} style={{ display: 'block', overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}>
          {failed ? caption : `${info.imageIllustrative ? (lang === 'uk' ? 'Ілюстрація · ' : 'Illustration · ') : ''}${info.imageCredit} · ${info.imageLicense}`}
        </span>}
      </figcaption>
    </figure>
  );
}
