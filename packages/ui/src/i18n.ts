import en from './locales/en.json'
import id from './locales/id.json'

export const messages = { en, id }
export type Locale = keyof typeof messages
export const locales = Object.keys(messages) as Locale[]

declare module 'use-intl' {
  interface AppConfig {
    Locale: Locale
    Messages: typeof en
  }
}

/** The saved choice wins. Otherwise Indonesian systems get Indonesian, all others English. */
export function initialLocale(saved: string | null, systemLanguage: string): Locale {
  if (saved === 'en' || saved === 'id') return saved
  return /^id(-|$)/i.test(systemLanguage) ? 'id' : 'en'
}
