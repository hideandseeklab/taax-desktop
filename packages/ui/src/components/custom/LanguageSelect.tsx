import { useTranslations } from 'use-intl'
import { locales, type Locale } from '../../i18n'

export function LanguageSelect({ locale, onChange }: { locale: Locale; onChange: (locale: Locale) => void }) {
  const t = useTranslations('language')
  return (
    <div className="field">
      <label htmlFor="language">{t('label')}</label>
      <select id="language" value={locale} onChange={(event) => onChange(event.target.value as Locale)}>
        {locales.map((value) => (
          <option key={value} value={value}>
            {t(value)}
          </option>
        ))}
      </select>
    </div>
  )
}
