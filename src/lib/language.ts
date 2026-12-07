import { cookies } from 'next/headers';
import type { Locale } from './locale';

export function getLanguage(): Locale {
  return cookies().get('lang')?.value === 'uk' ? 'uk' : 'en';
}
