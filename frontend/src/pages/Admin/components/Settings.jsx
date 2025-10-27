import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import './Settings.css'

const Settings = () => {
  const { t } = useLanguage()
  const { data: settingsData, loading, refetch } = useApi(apiService.admin.getSettings, {})
  const [settings, setSettings] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  // Только необходимые настройки
  const defaultSettings = {
    contact_email: 'info@mycompany.com',
    company_phone: '+7 (999) 123-45-67',
    company_address: 'Moscow, Russia',
    site_title: 'MyCompany - Construction',
    meta_description: 'Leading construction company with years of experience',
    working_hours: 'Mon - Fri: 9:00 - 18:00'
  }

  useEffect(() => {
    if (settingsData) {
      // Фильтруем только нужные настройки
      const filteredSettings = {}
      Object.keys(defaultSettings).forEach(key => {
        filteredSettings[key] = settingsData[key] || defaultSettings[key]
      })
      setSettings(filteredSettings)
    }
  }, [settingsData])

  const handleInputChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }))
    setSaved(false)
  }

  const handleSaveSettings = async () => {
    setSaving(true)
    try {
      await apiService.admin.updateSettingsBulk(settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
      refetch() // Обновляем данные
    } catch (error) {
      console.error('Error saving settings:', error)
      alert('Error saving settings')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="settings">
        <div className="loading">Loading settings...</div>
      </div>
    )
  }

  return (
    <div className="settings">
      <div className="manager-header">
        <h1>{t('admin.settings')}</h1>
        <p>Manage website settings and configuration</p>
      </div>

      <div className="settings-content">
        <div className="settings-section">
          <h3>Contact Information</h3>
          <div className="settings-grid">
            <div className="setting-group">
              <label>Contact Email</label>
              <input
                type="email"
                value={settings.contact_email || ''}
                onChange={(e) => handleInputChange('contact_email', e.target.value)}
                placeholder="info@company.com"
              />
            </div>

            <div className="setting-group">
              <label>Company Phone</label>
              <input
                type="tel"
                value={settings.company_phone || ''}
                onChange={(e) => handleInputChange('company_phone', e.target.value)}
                placeholder="+7 (999) 123-45-67"
              />
            </div>

            <div className="setting-group">
              <label>Company Address</label>
              <input
                type="text"
                value={settings.company_address || ''}
                onChange={(e) => handleInputChange('company_address', e.target.value)}
                placeholder="Moscow, Russia"
              />
            </div>

            <div className="setting-group">
              <label>Working Hours</label>
              <input
                type="text"
                value={settings.working_hours || ''}
                onChange={(e) => handleInputChange('working_hours', e.target.value)}
                placeholder="Mon - Fri: 9:00 - 18:00"
              />
            </div>
          </div>
        </div>

        <div className="settings-section">
          <h3>Website Settings</h3>
          <div className="settings-grid">
            <div className="setting-group full-width">
              <label>Site Title</label>
              <input
                type="text"
                value={settings.site_title || ''}
                onChange={(e) => handleInputChange('site_title', e.target.value)}
                placeholder="MyCompany - Construction"
              />
            </div>

            <div className="setting-group full-width">
              <label>Meta Description</label>
              <textarea
                value={settings.meta_description || ''}
                onChange={(e) => handleInputChange('meta_description', e.target.value)}
                rows="3"
                placeholder="Brief description for search engines"
              />
            </div>
          </div>
        </div>

        <div className="settings-actions">
          {saved && (
            <div className="save-message success">
              Settings saved successfully!
            </div>
          )}
          <button 
            className="save-btn"
            onClick={handleSaveSettings}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save All Settings'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default Settings