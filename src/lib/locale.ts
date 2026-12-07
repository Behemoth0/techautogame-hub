export type Locale = 'en' | 'uk';

export const categoryLabels: Record<string, [string, string]> = {
  tech: ['🔧 Technology', '🔧 Технології'],
  auto: ['🚗 Automotive', '🚗 Автомобілі'],
  gaming: ['🎮 Gaming', '🎮 Ігри'],
  'auto-safety': ['🛡️ Auto Safety', '🛡️ Автобезпека'],
  'auto-news': ['🚘 Auto News', '🚘 Автоновини'],
  'pc-hardware': ['💻 PC Hardware', '💻 Комплектуючі ПК'],
  'gaming-news': ['🕹️ Gaming News', '🕹️ Ігрові новини'],
  ai: ['🧠 AI & ML', '🧠 Штучний інтелект'],
  memes: ['😂 Memes', '😂 Меми'],
};

export function categoryLabel(category: string, locale: Locale) {
  return categoryLabels[category]?.[locale === 'uk' ? 1 : 0] || category;
}

export function formatDate(date: string, locale: Locale) {
  return new Date(date).toLocaleDateString(locale === 'uk' ? 'uk-UA' : 'en-US', {
    month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC',
  });
}
