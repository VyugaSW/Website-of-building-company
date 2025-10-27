import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'
import ReCAPTCHA from '../../components/common/ReCAPTCHA/ReCAPTCHA'
import './Contact.css'

const Contact = () => {
  const { t } = useLanguage()
  const { data: settings, loading: settingsLoading } = useApi(apiService.getSettings, {})
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  })
  const [recaptchaToken, setRecaptchaToken] = useState('')
  const [recaptchaConfig, setRecaptchaConfig] = useState({
    enabled: false,
    siteKey: ''
  })
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadRecaptchaConfig = async () => {
      try {
        console.log('Loading reCAPTCHA config...');
        const response = await apiService.getRecaptchaConfig()
        console.log('reCAPTCHA config loaded:', response.data)
        
        setRecaptchaConfig({
          enabled: response.data.enabled,
          siteKey: response.data.site_key 
        })
        
        console.log('Processed reCAPTCHA config:', {
          enabled: response.data.enabled,
          siteKey: response.data.site_key
        });
        
      } catch (err) {
        console.error('Failed to load reCAPTCHA config:', err)
        setRecaptchaConfig({ enabled: false, siteKey: '' })
      }
    }

    loadRecaptchaConfig()
  }, [])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    if (error) setError('')
    if (success) setSuccess(false)
  }

  const handleRecaptchaVerify = (token) => {
    setRecaptchaToken(token)
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (recaptchaConfig.enabled && !recaptchaToken) {
      setError('Please complete the CAPTCHA verification')
      return
    }

    setLoading(true)
    setError('')
    setSuccess(false)

    try {
      const payload = {
        ...formData,
        recaptcha_token: recaptchaToken
      }

      await apiService.sendContact(payload)
      setSuccess(true)
      
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      })
      setRecaptchaToken('')
      
      if (window.grecaptcha) {
        window.grecaptcha.reset()
      }
      
    } catch (err) {
      console.error('Contact form error:', err)
      const errorMessage = err.response?.data?.error || 
                          err.response?.data?.message || 
                          t('contact.error') || 
                          'Failed to send message'
      setError(errorMessage)
      
      if (window.grecaptcha) {
        window.grecaptcha.reset()
      }
      setRecaptchaToken('')
    } finally {
      setLoading(false)
    }
  }

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      subject: '',
      message: ''
    })
    setRecaptchaToken('')
    setError('')
    setSuccess(false)
    if (window.grecaptcha) {
      window.grecaptcha.reset()
    }
  }

  if (settingsLoading) {
    return (
      <div className="contact">
        <div className="container">
          <div className="loading">Loading contact information...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="contact">
      <div className="container">
        <div className="contact-header">
          <h1>{t('contact.title')}</h1>
          <p>Get in touch with us for any inquiries or projects</p>
        </div>

        <div className="contact-content">
          <div className="contact-info">
            <div className="info-item">
              <h3>Email</h3>
              <p>{settings.contact_email || 'info@mycompany.com'}</p>
            </div>
            <div className="info-item">
              <h3>Phone</h3>
              <p>{settings.company_phone || '+7 (999) 123-45-67'}</p>
            </div>
            <div className="info-item">
              <h3>Address</h3>
              <p>{settings.company_address || 'Moscow, Russia'}</p>
            </div>
            {settings.working_hours && (
              <div className="info-item">
                <h3>Working Hours</h3>
                <p>{settings.working_hours}</p>
              </div>
            )}
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            {success && (
              <div className="alert success">
                {t('contact.success')}
              </div>
            )}
            
            {error && (
              <div className="alert error">
                {error}
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="name">{t('contact.name')} *</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">{t('contact.email')} *</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="phone">{t('contact.phone')}</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </div>
              <div className="form-group">
                <label htmlFor="subject">{t('contact.subject')}</label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  value={formData.subject}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="message">{t('contact.message')} *</label>
              <textarea
                id="message"
                name="message"
                rows="6"
                value={formData.message}
                onChange={handleChange}
                required
              ></textarea>
            </div>
            
            {/* reCAPTCHA */}
            {recaptchaConfig.enabled && (
              <div className="recaptcha-section">
                <ReCAPTCHA
                  onVerify={handleRecaptchaVerify}
                  siteKey={recaptchaConfig.siteKey}
                  theme="light" 
                  size="normal"
                />
                {!recaptchaToken && error && recaptchaConfig.enabled && (
                  <div className="recaptcha-error">
                    {t('contact.recaptchaRequired') || 'Please complete the CAPTCHA verification'}
                  </div>
                )}
              </div>
            )}

            <button 
              type="submit" 
              className="submit-btn"
              disabled={loading}
            >
              {loading ? t('common.loading') : t('common.submit')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}

export default Contact