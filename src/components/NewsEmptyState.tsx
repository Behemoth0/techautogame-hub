import type { Locale } from '@/lib/locale';

export default function NewsEmptyState({ lang }: { lang: Locale }) {
  return (
    <div style={{ maxWidth: '760px', margin: '3rem auto', padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
      <h2>{lang === 'uk' ? 'Очікуємо перевірені актуальні новини' : 'Waiting for verified current news'}</h2>
      <p>{lang === 'uk'
        ? 'Ми публікуємо лише новини з підтвердженою датою за сьогодні або вчора — одночасно українською та англійською. Якщо джерела або безкоштовні сервіси недоступні, застарілі матеріали не підставляються.'
        : 'We publish news dated today or yesterday, verified against the source, in both English and Ukrainian. If sources or free services are unavailable, older stories are not substituted.'}</p>
    </div>
  );
}
