import React from 'react'
import { useTheme } from '../../../context/ThemeContext'
import { useLanguage } from '../../../context/LanguageContext'
import './ThemeToggle.css'

const ThemeToggle = () => {
  const { theme, toggleTheme } = useTheme()
  const { t } = useLanguage()

  return (
    <button 
      className={`theme-toggle ${theme}`}
      onClick={toggleTheme}
      aria-label={t('theme.toggle')}
    >
      <span className="theme-text">
        {t(`theme.${theme}`)}
      </span>
    </button>
  )
}

export default ThemeToggle