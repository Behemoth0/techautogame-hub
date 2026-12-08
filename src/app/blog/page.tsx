import NewsEmptyState from '@/components/NewsEmptyState';
import Link from 'next/link';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ArticleCard from '@/components/ArticleCard';
import { getCurrentPosts, localizePost } from '@/lib/posts';
import { getLanguage } from '@/lib/language';

export default function BlogPage({ searchParams }: { searchParams: { page?: string } }) {
  const lang = getLanguage();
  const posts = getCurrentPosts();
  const pages = Math.max(1, Math.ceil(posts.length / 30));
  const requestedPage = Number(searchParams.page);
  const page = Number.isSafeInteger(requestedPage) ? Math.min(pages, Math.max(1, requestedPage)) : 1;
  const title = lang === 'uk' ? 'Усі статті' : 'All Articles';
  return (
    <>
      <Header initialLang={lang} />
      <main>
        <div className="section-header"><h1 className="section-title">{title}</h1></div>
        {posts.length === 0 && <NewsEmptyState lang={lang} />}
        <div className="articles-grid">
          {posts.slice((page - 1) * 30, page * 30).map(post => (
            <ArticleCard key={post.slug} article={localizePost(post, lang)} lang={lang} />
          ))}
        </div>
        <nav aria-label={lang === 'uk' ? 'Сторінки статей' : 'Article pages'} className="section-header">
          {page > 1 && <Link href={`/blog?page=${page - 1}`}>{lang === 'uk' ? '← Попередня' : '← Previous'}</Link>}
          <span>{page} / {pages}</span>
          {page < pages && <Link href={`/blog?page=${page + 1}`}>{lang === 'uk' ? 'Наступна →' : 'Next →'}</Link>}
        </nav>
      </main>
      <Footer />
    </>
  );
}
