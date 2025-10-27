import React from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import './LanguageSwitcher.css'

const LanguageSwitcher = () => {
  const { language, setLanguage, t } = useLanguage()

  const languages = [
    { code: 'en', name: t('language.en'), flag: '??' },
    { code: 'ru', name: t('language.ru'), flag: '??' }
  ]

  const switchLanguage = () => {
    const currentIndex = languages.findIndex(lang => lang.code === language)
    const nextIndex = (currentIndex + 1) % languages.length
    setLanguage(languages[nextIndex].code)
  }

  const currentLanguage = languages.find(lang => lang.code === language)

  return (
    <button 
      className="language-switcher"
      onClick={switchLanguage}
      aria-label={t('language.switch')}
    >
      <span className="language-flag">{currentLanguage.flag}</span>
      <span className="language-code">{currentLanguage.code.toUpperCase()}</span>
    </button>
  )
}

export default LanguageSwitcher