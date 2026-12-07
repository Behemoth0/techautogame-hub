import { getLanguage } from '@/lib/language';
import { categoryLabel } from '@/lib/locale';
import Link from 'next/link';

export default function Footer() {
  const lang = getLanguage();
  const year = new Date().getFullYear();
  return (
    <footer>
      <div className="footer-inner">
        <div className="footer-brand">
          <span className="logo" style={{ fontSize: '1.3rem' }}>⚡ TechAutoGame Hub</span>
          <p>{lang === 'uk' ? 'Щоденні новини про технології, автомобілі та ігри. Матеріали створюються за допомогою ШІ.' : 'Your daily source for tech gadgets, car reviews, and gaming gear. AI-powered content updated every day.'}</p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.8rem' }}>
            {lang === 'uk' ? '🛒 Ми використовуємо партнерські посилання. ' : '🛒 We use affiliate links. '}<Link href="/affiliate-disclosure" style={{ color: '#818cf8' }}>{lang === 'uk' ? 'Докладніше' : 'Disclosure'}</Link>
          </p>
        </div>
        <div className="footer-links">
          <h4>{lang === 'uk' ? 'Категорії' : 'Categories'}</h4>
          <Link href="/category/tech">{categoryLabel('tech', lang)}</Link>
          <Link href="/category/auto">{categoryLabel('auto', lang)}</Link>
          <Link href="/category/gaming">{categoryLabel('gaming', lang)}</Link>
        </div>
        <div className="footer-links">
          <h4>{lang === 'uk' ? 'Інформація' : 'Info'}</h4>
          <Link href="/about">{lang === 'uk' ? 'Про нас' : 'About Us'}</Link>
          <Link href="/affiliate-disclosure">{lang === 'uk' ? 'Партнерські посилання' : 'Affiliate Disclosure'}</Link>
          <Link href="/privacy">{lang === 'uk' ? 'Політика конфіденційності' : 'Privacy Policy'}</Link>
          <Link href="/sitemap.xml">{lang === 'uk' ? 'Мапа сайту' : 'Sitemap'}</Link>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {year} TechAutoGame Hub. {lang === 'uk' ? 'Усі права захищено.' : 'All rights reserved.'}</span>
      </div>
    </footer>
  );
}
