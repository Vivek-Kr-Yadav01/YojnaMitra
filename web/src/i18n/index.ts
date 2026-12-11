import type { AppLanguage } from '../domain/types';
import en from './en.json';
import hi from './hi.json';

export type I18nDict = typeof en;

const DICTS: Record<AppLanguage, I18nDict> = { en, hi };

export function getDict(lang: AppLanguage): I18nDict {
  return DICTS[lang] ?? en;
}

export function interpolate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) =>
    vars[k] !== undefined ? String(vars[k]) : ''
  );
}

/**
 * Resolve path like 'fields.dob.label' safely against en.json / hi.json.
 */
export function tr(
  lang: AppLanguage,
  keyPath: string,
  vars?: Record<string, string | number>
): string {
  const parts = keyPath.split('.');
  let cur: unknown = getDict(lang);
  for (const p of parts) {
    if (cur && typeof cur === 'object' && p in (cur as Record<string, unknown>)) {
      cur = (cur as Record<string, unknown>)[p];
    } else {
      cur = undefined;
      break;
    }
  }
  if (typeof cur !== 'string') {
    // Fallback to English if missing
    let fb: unknown = en;
    for (const p of parts) {
      if (fb && typeof fb === 'object' && p in (fb as Record<string, unknown>)) {
        fb = (fb as Record<string, unknown>)[p];
      } else {
        return keyPath;
      }
    }
    if (typeof fb !== 'string') return keyPath;
    return vars ? interpolate(fb, vars) : fb;
  }
  return vars ? interpolate(cur, vars) : cur;
}

export function detectDefaultLanguage(): AppLanguage {
  try {
    const saved = localStorage.getItem('yojanamitra_lang');
    if (saved === 'en' || saved === 'hi') return saved;
  } catch {
    // ignore
  }
  if (typeof navigator !== 'undefined' && navigator.language) {
    return navigator.language.toLowerCase().startsWith('hi') ? 'hi' : 'en';
  }
  return 'en';
}
