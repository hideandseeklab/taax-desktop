import { useEffect, useState } from 'react'
import { IntlProvider } from 'use-intl'
import { LanguageSelect } from './components/custom/LanguageSelect'
import { initialLocale, messages, type Locale } from './i18n'

const STORAGE_KEY = 'locale'

export function App({ systemLanguage }: { systemLanguage: string }) {
  const [locale, setLocale] = useState(() => initialLocale(localStorage.getItem(STORAGE_KEY), systemLanguage))

  useEffect(() => {
    document.documentElement.lang = locale
  }, [locale])

  function choose(next: Locale) {
    localStorage.setItem(STORAGE_KEY, next)
    setLocale(next)
  }

  return (
    <IntlProvider locale={locale} messages={messages[locale]}>
      <header className="toolbar">
        <LanguageSelect locale={locale} onChange={choose} />
      </header>
    </IntlProvider>
  )
}
