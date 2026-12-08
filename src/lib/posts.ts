import { getArticleImage } from './article-images';
import { isCurrentNews } from './news-dates';
import { hasReadableUkrainianTranslation, isUkrainian } from './translation-validation';
import type { Locale } from './locale';
import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';

const postsDirectory = path.join(process.cwd(), 'content', 'posts');

export interface PostFrontmatter {
  title: string;
  verifiedNews?: boolean;
  pipelineVersion?: number;
  sourceUrl?: string;
  sourcePublishedAt?: string;
  newsDate?: string;
  titleUk?: string;
  excerpt: string;
  excerptUk?: string;
  category: 'tech' | 'auto' | 'gaming' | 'auto-safety' | 'auto-news' | 'pc-hardware' | 'gaming-news' | 'ai' | 'memes';
  date: string;
  image?: string;
  imageCredit?: string;
  imageSource?: string;
  imageLicense?: string;
  imageLicenseUrl?: string;
  imageCaptionEn?: string;
  imageCaptionUk?: string;
  imageIllustrative?: boolean;
  imageFit?: string;
  tags?: string[];
  readTime?: number;
  isNew?: boolean;
  isHot?: boolean;
  locale?: string;
}

export interface Post extends PostFrontmatter {
  slug: string;
  content: string;
  contentUk?: string;
}

function ensurePostsDirectory() {
  if (!fs.existsSync(postsDirectory)) {
    fs.mkdirSync(postsDirectory, { recursive: true });
  }
}

export function getAllPosts(): Post[] {
  ensurePostsDirectory();
  const fileNames = fs.readdirSync(postsDirectory).filter(f => f.endsWith('.md') || f.endsWith('.mdx'));
  
  const posts = fileNames.map((fileName) => {
    const slug = fileName.replace(/\.(md|mdx)$/, '');
    const fullPath = path.join(postsDirectory, fileName);
    const fileContents = fs.readFileSync(fullPath, 'utf8');
    const { data, content } = matter(fileContents);
    
    let enContent = content;
    let ukContent = '';
    if (/^---UK---\s*$/m.test(content)) {
      const parts = content.split(/^---UK---\s*$/m);
      enContent = parts[0].trim();
      ukContent = parts[1].trim();
    }
    
    return {
      slug,
      content: enContent,
      contentUk: ukContent,
      ...(data as PostFrontmatter),
      ...getArticleImage(data),
    };
  });

  return posts.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getPostBySlug(slug: string): Post | null {
  ensurePostsDirectory();
  const extensions = ['.md', '.mdx'];
  for (const ext of extensions) {
    const fullPath = path.join(postsDirectory, `${slug}${ext}`);
    if (fs.existsSync(fullPath)) {
      const fileContents = fs.readFileSync(fullPath, 'utf8');
      const { data, content } = matter(fileContents);
      
      let enContent = content;
      let ukContent = '';
      if (/^---UK---\s*$/m.test(content)) {
        const parts = content.split(/^---UK---\s*$/m);
        enContent = parts[0].trim();
        ukContent = parts[1].trim();
      }

      return { 
        slug, 
        content: enContent, 
        contentUk: ukContent,
        ...(data as PostFrontmatter),
        ...getArticleImage(data)
      };
    }
  }
  return null;
}

export function getPostsByCategory(category: string): Post[] {
  return getCurrentPosts().filter(p => p.category === category);
}

export function getLatestPosts(limit = 6): Post[] {
  return getCurrentPosts().slice(0, limit);
}

// A missing translation must never silently become English in Ukrainian mode.
export function localizePost(post: Post, locale: Locale): Post {
  if (locale === 'en') return post;
  const complete = hasReadableUkrainianTranslation(post);
  return {
    ...post,
    title: isUkrainian(post.titleUk, post.title) ? post.titleUk! : 'Український переклад готується',
    excerpt: isUkrainian(post.excerptUk, post.excerpt) ? post.excerptUk! : 'Український переклад цієї статті ще готується. Англійська версія доступна через перемикач EN.',
    content: complete ? post.contentUk! : '## Український переклад готується\n\nПовний український переклад цієї статті ще не готовий. Ви можете прочитати оригінал, обравши EN у верхній частині сторінки.',
  };
}

export function getCurrentPosts(): Post[] {
  return getAllPosts().filter(post => isCurrentNews(post));
}
