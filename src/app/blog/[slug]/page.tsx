import { isCurrentNews } from '@/lib/news-dates';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AffiliateBox from '@/components/AffiliateBox';
import AdBanner from '@/components/AdBanner';
import { getPostBySlug, localizePost } from '@/lib/posts';
import { getLanguage } from '@/lib/language';
import { categoryLabel, formatDate } from '@/lib/locale';
import { notFound } from 'next/navigation';

import type { Metadata } from 'next';

interface Props {
  params: { slug: string };
}

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const rawPost = getPostBySlug(params.slug);
  if (!rawPost) return {};
  const post = localizePost(rawPost, getLanguage());
  return {
    title: `${post.title} | TechAutoGame Hub`,
    description: post.excerpt,
    keywords: post.tags?.join(', '),
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.image ? [post.image] : [],
      type: 'article',
      publishedTime: post.date,
    },
  };
}

function markdownToHtml(md: string): string {
  return md
    .replace(/^# (.+)$/gm, '<h1>$1</h1>')
    .replace(/^## (.+)$/gm, '<h2>$1</h2>')
    .replace(/^### (.+)$/gm, '<h3>$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[(.+?)\]\((.+?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>\n?)+/g, '<ul>$&</ul>')
    .replace(/\n\n/g, '</p><p>')
    .replace(/^(?!<[h|u|l])/gm, '')
    .trim();
}

export default async function ArticlePage({ params }: Props) {
  const rawPost = getPostBySlug(params.slug);
  if (!rawPost) notFound();
  const lang = getLanguage();
  const post = localizePost(rawPost, lang);
  const { title, excerpt, content: markdownContent } = post;
  const htmlContent = `<p>${markdownToHtml(markdownContent)}</p>`;
  const catLabel = categoryLabel(post.category, lang);

  return (
    <>
      <Header initialLang={lang} />
      <main>
        <article className="article-page">
          {!isCurrentNews(post) && post.verifiedNews && (
            <p style={{ color: 'var(--text-muted)' }}>{lang === 'uk' ? 'Архівна новина. Дата події: ' : 'Archived news. Story date: '}{post.newsDate}</p>
          )}
          {/* BREADCRUMB */}
          <div style={{ marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <a href="/" style={{ color: 'var(--text-muted)' }}>{lang === 'uk' ? 'Головна' : 'Home'}</a>
            {' → '}
            <a href={`/category/${post.category}`} style={{ color: 'var(--text-muted)' }}>{catLabel}</a>
            {' → '}
            <span style={{ color: 'var(--text-secondary)' }}>{title.slice(0, 40)}...</span>
          </div>

          {/* META */}
          <div className="article-meta">
            <span className={`card-category cat-${post.category}`}>{catLabel}</span>
            {post.isHot && <span className="badge badge-hot">🔥 {lang === 'uk' ? 'Популярне' : 'Hot'}</span>}
            {post.isNew && <span className="badge badge-new">{lang === 'uk' ? 'Нове' : 'New'}</span>}
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              {formatDate(post.date, lang)}
            </span>
            <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              ⏱ {post.readTime || 5} {lang === 'uk' ? 'хв читання' : 'min read'}
            </span>
          </div>

          {/* TITLE */}
          <h1 className="article-title">{title}</h1>
          
          {/* EXCERPT */}
          <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', lineHeight: 1.6, marginBottom: '2rem', fontStyle: 'italic', borderLeft: '3px solid #6366f1', paddingLeft: '1rem' }}>
            {excerpt}
          </p>

          {/* HERO IMAGE */}
          {post.image && (
            <img src={post.image} alt={title} className="article-hero-img" />
          )}

          {/* AD TOP */}
          <AdBanner lang={lang} slot="article-top" />

          {/* AFFILIATE BOX TOP */}
          {!post.verifiedNews && <AffiliateBox content={rawPost.content} lang={lang} category={post.category} />}

          {/* CONTENT */}
          <div 
            className="article-content"
            dangerouslySetInnerHTML={{ __html: htmlContent }}
          />

          {/* AD MIDDLE */}
          <AdBanner lang={lang} slot="article-mid" />

          {/* AFFILIATE BOX BOTTOM */}
          {!post.verifiedNews && <AffiliateBox
            content={rawPost.content} lang={lang}
            category={post.category}
            title={lang === 'uk' ? '🛍️ Товари зі статті' : '🛍️ Products Mentioned in This Article'}
          />}

          {/* TAGS */}
          {post.tags && post.tags.length > 0 && (
            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border)' }}>
              <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{lang === 'uk' ? 'Теги: ' : 'Tags: '}</span>
              {post.tags.map(tag => (
                <span key={tag} style={{
                  display: 'inline-block',
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border)',
                  borderRadius: '50px',
                  padding: '0.2rem 0.75rem',
                  fontSize: '0.8rem',
                  color: 'var(--text-secondary)',
                  marginLeft: '0.4rem',
                  marginBottom: '0.4rem',
                }}>{tag}</span>
              ))}
            </div>
          )}

          {/* AD BOTTOM */}
          <AdBanner lang={lang} slot="article-bottom" />

          {/* DISCLAIMER */}
          <div style={{
            background: 'rgba(99,102,241,0.05)',
            border: '1px solid rgba(99,102,241,0.1)',
            borderRadius: '12px',
            padding: '1rem',
            marginTop: '2rem',
            fontSize: '0.8rem',
            color: 'var(--text-muted)',
          }}>
            <strong style={{ color: 'var(--text-secondary)' }}>{lang === 'uk' ? 'Партнерські посилання:' : 'Affiliate Disclosure:'}</strong> {lang === 'uk' ? 'Ми можемо отримати комісію за покупки через партнерські посилання без додаткових витрат для вас.' : 'We may earn commissions from purchases through affiliate links at no extra cost to you.'}
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
