import React from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import './Footer.css'

const Footer = () => {
  const { t } = useLanguage()
  const { data: settings, loading } = useApi(apiService.getSettings, {})
  const currentYear = new Date().getFullYear()

  if (loading) {
    return (
      <footer className="footer">
        <div className="footer-container">
          <div className="loading">Loading...</div>
        </div>
      </footer>
    )
  }

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-section">
            <h3>{settings.site_title || 'MyCompany'}</h3>
            <p>{settings.meta_description || 'Leading construction company with years of experience in building excellence.'}</p>
          </div>
          
          <div className="footer-section">
            <h4>{t('nav.contact')}</h4>
            <p>Email: {settings.contact_email || 'info@mycompany.com'}</p>
            <p>Phone: {settings.company_phone || '+7 (999) 123-45-67'}</p>
            <p>Address: {settings.company_address || 'Moscow, Russia'}</p>
            {settings.working_hours && (
              <p>Hours: {settings.working_hours}</p>
            )}
          </div>
        </div>
        
        <div className="footer-bottom">
          <p>&copy; {currentYear} {settings.site_title || 'MyCompany'}. {t('common.allRightsReserved')}</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer