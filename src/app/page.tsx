import NewsEmptyState from '@/components/NewsEmptyState';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ArticleCard from '@/components/ArticleCard';
import AdBanner from '@/components/AdBanner';
import { getCurrentPosts, localizePost } from '@/lib/posts';
import { getLanguage } from '@/lib/language';
import { categoryLabel, categoryLabels } from '@/lib/locale';
import Link from 'next/link';


export default async function HomePage() {
  const lang = getLanguage();
  const allPosts = getCurrentPosts();
  const displayArticles = allPosts.slice(0, 6).map(post => localizePost(post, lang));
  const featured = displayArticles[0];
  const rest = displayArticles.slice(1);

  return (
    <>
      <Header initialLang={lang} />
      <main>
        {/* HERO */}
        <section className="hero">
          <div className="hero-tag">⚡ {lang === 'uk' ? 'Щоденні матеріали за допомогою ШІ' : 'Daily articles assisted by AI'}</div>
          <h1>
            <span className="gradient-text">{lang === 'uk' ? 'Технології. Авто. Ігри.' : 'Tech. Auto. Gaming.'}</span>
            <br />{lang === 'uk' ? 'Новини, поради та порівняння' : 'News, Guides & Comparisons'}
          </h1>
          <p>{lang === 'uk' ? 'Дізнавайтеся про гаджети, автомобілі та ігрову техніку. Новини, добірки й поради — щодня.' : 'Explore gadgets, cars, and gaming gear. News, roundups and guides — updated daily.'}</p>
          <div className="category-pills">
            {Object.keys(categoryLabels).map(category => (
              <Link key={category} href={`/category/${category}`} className={`pill pill-${category}`}>
                {categoryLabel(category, lang)}
              </Link>
            ))}
          </div>
        </section>

        {/* AD BANNER TOP */}
        <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '0 1.5rem' }}>
          <AdBanner lang={lang} slot="top-banner" />
        </div>

        {allPosts.length === 0 && <NewsEmptyState lang={lang} />}
        {/* FEATURED ARTICLE */}
        {featured && (
          <section style={{ maxWidth: '1280px', margin: '2rem auto', padding: '0 1.5rem' }}>
            <Link href={`/blog/${featured.slug}`} style={{ display: 'block', textDecoration: 'none' }}>
              <div style={{
                background: 'var(--bg-card)',
                borderRadius: '20px',
                overflow: 'hidden',
                border: '1px solid var(--border)',
                display: 'grid',
                gridTemplateColumns: featured.image ? '1fr 1fr' : '1fr',
                minHeight: '350px',
                transition: 'all 0.3s',
              }}
                className="article-card"
              >
                {featured.image && (
                  <img
                    src={featured.image}
                    alt={featured.title}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                )}
                <div style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                    <span className={`card-category cat-${featured.category}`}>
                      {categoryLabel(featured.category, lang)}
                    </span>
                    <span className="badge badge-hot">{lang === 'uk' ? 'Рекомендуємо' : 'Featured'}</span>
                  </div>
                  <h2 style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.8rem', fontWeight: 800, lineHeight: 1.2, marginBottom: '1rem', color: 'var(--text-primary)' }}>
                    {featured.title}
                  </h2>
                  <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{featured.excerpt}</p>
                  <span className="read-more" style={{ fontSize: '1rem' }}>
                    {lang === 'uk' ? 'Читати статтю →' : 'Read Article →'}
                  </span>
                </div>
              </div>
            </Link>
          </section>
        )}

        {/* LATEST ARTICLES */}
        <div className="section-header">
          <h2 className="section-title">{lang === 'uk' ? 'Останні статті' : 'Latest Articles'}</h2>
          <Link href="/blog" className="section-link">{lang === 'uk' ? 'Усі статті →' : 'View all →'}</Link>
        </div>
        <div className="articles-grid">
          {rest.map(article => (
            <ArticleCard key={article.slug} article={article} lang={lang} />
          ))}
        </div>

        {/* AD BANNER MIDDLE */}
        <div style={{ maxWidth: '1280px', margin: '1rem auto', padding: '0 1.5rem' }}>
          <AdBanner lang={lang} slot="mid-banner" />
        </div>

        {/* STATS BAR */}
        <section style={{ maxWidth: '1280px', margin: '3rem auto', padding: '0 1.5rem' }}>
          <div style={{
            background: 'var(--bg-card)',
            border: '1px solid var(--border)',
            borderRadius: '16px',
            padding: '2rem',
            display: 'grid',
            gridTemplateColumns: 'repeat(4, 1fr)',
            gap: '1rem',
            textAlign: 'center',
          }}>
            {[
              { icon: '📝', value: allPosts.length, label: lang === 'uk' ? 'Статей' : 'Articles' },
              { icon: '🚗', value: allPosts.filter(p => p.category.startsWith('auto')).length, label: lang === 'uk' ? 'Автомобілі та безпека' : 'Auto & Safety' },
              { icon: '🎮', value: allPosts.filter(p => p.category.startsWith('gaming')).length, label: lang === 'uk' ? 'Ігрових статей' : 'Gaming Articles' },
              { icon: '🧠', value: allPosts.filter(p => p.category === 'ai').length, label: lang === 'uk' ? 'Матеріалів про ШІ' : 'AI Articles' },
              { icon: '💻', value: allPosts.filter(p => p.category === 'pc-hardware').length, label: lang === 'uk' ? 'Комплектуючі ПК' : 'PC Hardware' },
              { icon: '😂', value: allPosts.filter(p => p.category === 'memes').length, label: lang === 'uk' ? 'Мемів' : 'Memes' },
            ].map(stat => (
              <div key={stat.label}>
                <div style={{ fontSize: '2rem' }}>{stat.icon}</div>
                <div style={{ fontFamily: "'Outfit', sans-serif", fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                  {stat.value}
                </div>
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
