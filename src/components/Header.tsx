'use client';
import Link from 'next/link';
import { useState } from 'react';
import type { Locale } from '@/lib/locale';


const NAV = [
  { href: '/category/tech', labelEn: '🔧 Tech', labelUk: '🔧 Технології' },
  { href: '/category/auto', labelEn: '🚗 Auto', labelUk: '🚗 Авто' },
  { href: '/category/gaming', labelEn: '🎮 Gaming', labelUk: '🎮 Ігри' },
  { href: '/category/auto-safety', labelEn: '🛡️ Auto Safety', labelUk: '🛡️ Автобезпека' },
  { href: '/category/auto-news', labelEn: '🚘 Auto News', labelUk: '🚘 Автоновини' },
  { href: '/category/pc-hardware', labelEn: '💻 PC Hardware', labelUk: '💻 Комплектуючі ПК' },
  { href: '/category/gaming-news', labelEn: '🕹️ Gaming News', labelUk: '🕹️ Ігрові новини' },
  { href: '/category/ai', labelEn: '🧠 AI', labelUk: '🧠 ШІ' },
  { href: '/category/memes', labelEn: '😂 Memes', labelUk: '😂 Меми' },
];

export default function Header({ initialLang = 'en' }: { initialLang?: Locale }) {
  const [lang, setLang] = useState<Locale>(initialLang);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLangChange = (newLang: 'en'|'uk') => {
    setLang(newLang);
    document.cookie = `lang=${newLang}; path=/; max-age=31536000; SameSite=Lax`;
    window.location.reload();
  };

  return (
    <header>
      <div className="header-inner">
        <Link href="/" className="logo">⚡ TechAutoGame</Link>

        {/* Desktop nav */}
        <nav className="desktop-nav">
          {NAV.map(n => <Link key={n.href} href={n.href}>{lang === 'uk' ? n.labelUk : n.labelEn}</Link>)}
        </nav>

        <div style={{ display:'flex', gap:'0.75rem', alignItems:'center' }}>
          <div className="lang-switcher">
            <button className={`lang-btn ${lang==='en'?'active':''}`} onClick={()=>handleLangChange('en')} aria-pressed={lang === 'en'} lang="en">EN</button>
            <button className={`lang-btn ${lang==='uk'?'active':''}`} onClick={()=>handleLangChange('uk')} aria-pressed={lang === 'uk'} lang="uk">УКР</button>
          </div>
          {/* Mobile burger */}
          <button
            className="mobile-menu-btn"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={lang === 'uk' ? 'Меню' : 'Menu'} aria-expanded={menuOpen}
            style={{ background:'none', border:'1px solid var(--border)', padding:'6px 10px', borderRadius:'8px', color:'var(--text-secondary)', cursor:'pointer', display:'none' }}
          >☰</button>
        </div>
      </div>

      {/* Mobile nav */}
      {menuOpen && (
        <nav style={{ padding:'1rem 1.5rem', borderTop:'1px solid var(--border)', display:'flex', flexWrap:'wrap', gap:'0.75rem' }}>
          {NAV.map(n => (
            <Link key={n.href} href={n.href} style={{ color:'var(--text-secondary)', textDecoration:'none', fontSize:'0.95rem' }} onClick={()=>setMenuOpen(false)}>
              {lang === 'uk' ? n.labelUk : n.labelEn}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
