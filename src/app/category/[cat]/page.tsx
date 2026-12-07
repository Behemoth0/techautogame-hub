import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ArticleCard from '@/components/ArticleCard';
import AdBanner from '@/components/AdBanner';
import { getPostsByCategory, localizePost } from '@/lib/posts';
import { getLanguage } from '@/lib/language';
import { categoryLabel } from '@/lib/locale';
import { notFound } from 'next/navigation';

import type { Metadata } from 'next';

const CATEGORY_META: Record<string, { emoji: string; title: string; description: string; color: string }> = {
  tech: {
    emoji: '🔧',
    title: 'Technology Reviews',
    description: 'Latest tech gadgets, laptops, phones, and accessories reviewed and rated.',
    color: '#6366f1',
  },
  auto: {
    emoji: '🚗',
    title: 'Automotive Reviews',
    description: 'Car reviews, dashcams, accessories, and everything automotive.',
    color: '#f59e0b',
  },
  gaming: {
    emoji: '🎮',
    title: 'Gaming Reviews',
    description: 'Gaming laptops, consoles, peripherals, and gear reviewed.',
    color: '#10b981',
  },
  'auto-safety': {
    emoji: '🛡️',
    title: 'Auto Safety',
    description: 'Car safety ratings, ADAS tech, dash cams, crash tests and everything to keep you safe on the road.',
    color: '#ef4444',
  },
  'auto-news': {
    emoji: '🚘',
    title: 'Auto Industry News',
    description: 'Latest news from the automotive world — new models, EV market, motorsport and manufacturer updates.',
    color: '#f97316',
  },
  'pc-hardware': {
    emoji: '💻',
    title: 'PC Hardware',
    description: 'GPUs, CPUs, RAM, SSDs, cooling and everything you need to build or upgrade your PC in 2025.',
    color: '#06b6d4',
  },
  'gaming-news': {
    emoji: '🕹️',
    title: 'Gaming News',
    description: 'New game releases, announcements, updates, esports and everything happening in gaming.',
    color: '#a855f7',
  },
  ai: {
    emoji: '🧠',
    title: 'AI & Machine Learning',
    description: 'Latest AI tools, news and how artificial intelligence is shaping the future.',
    color: '#8b5cf6',
  },
  memes: {
    emoji: '😂',
    title: 'Tech Memes & Fun',
    description: 'Relatable tech, gaming and car humor. For when you need a laugh.',
    color: '#ec4899',
  },
};

interface Props {
  params: { cat: string };
}

export async function generateStaticParams() {
  return ['tech', 'auto', 'gaming', 'auto-safety', 'auto-news', 'pc-hardware', 'gaming-news', 'ai', 'memes'].map(cat => ({ cat }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const meta = CATEGORY_META[params.cat as keyof typeof CATEGORY_META];
  if (!meta) return {};
  return {
    title: `${categoryLabel(params.cat, getLanguage())} | TechAutoGame Hub`,
    description: getLanguage() === 'uk' ? 'Новини, статті та корисні поради в цій категорії.' : meta.description,
  };
}

export default async function CategoryPage({ params }: Props) {
  const { cat } = params;
  const meta = CATEGORY_META[cat as keyof typeof CATEGORY_META];
  if (!meta) notFound();

  const lang = getLanguage();

  const display = getPostsByCategory(cat).map(post => localizePost(post, lang));
  return (
    <>
      <Header initialLang={lang} />
      <main>
        <section style={{ padding: '4rem 1.5rem 2rem', textAlign: 'center', position: 'relative' }}>
          <div style={{
            position: 'absolute', top: '-50%', left: '50%', transform: 'translateX(-50%)',
            width: '600px', height: '600px',
            background: `radial-gradient(circle, ${meta.color}20 0%, transparent 70%)`,
            pointerEvents: 'none',
          }} />
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>{meta.emoji}</div>
          <h1 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>
            {lang === 'uk' ? categoryLabel(cat, lang) : meta.title}
          </h1>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '500px', margin: '0 auto' }}>
            {lang === 'uk' ? 'Новини, статті та корисні поради в цій категорії.' : meta.description}
          </p>
        </section>

        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <AdBanner lang={lang} slot={`${cat}-top`} />
        </div>

        <div className="articles-grid">
          {display.map(article => (
            <ArticleCard key={article.slug} article={article} lang={lang} />
          ))}
        </div>

        <div style={{ maxWidth: '1280px', margin: '1rem auto', padding: '0 1.5rem' }}>
          <AdBanner lang={lang} slot={`${cat}-bottom`} />
        </div>
      </main>
      <Footer />
    </>
  );
}
