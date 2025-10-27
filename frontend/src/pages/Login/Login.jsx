import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLanguage } from '../../context/LanguageContext'
import { useAuth } from '../../context/AuthContext'
import './Login.css'

const Login = () => {
  const { t } = useLanguage()
  const { login } = useAuth()
  const navigate = useNavigate()
  
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    // Очищаем ошибку при вводе
    if (error) setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    // Базовая валидация
    if (!formData.username.trim() || !formData.password.trim()) {
      setError(t('auth.required_fields'))
      setLoading(false)
      return
    }

    try {
      await login(formData.username, formData.password)
      navigate('/admin')
    } catch (err) {
      // Показываем понятное сообщение об ошибке
      const errorMessage = err.response?.data?.message || t('auth.invalid_credentials')
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login">
      <div className="login-container">
        <div className="login-card">
          <h1>{t('auth.login')}</h1>
          <p className="login-subtitle">Enter your credentials to access the admin panel</p>
          
          {error && (
            <div className="alert error">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="username">{t('auth.username')}</label>
              <input
                type="text"
                id="username"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder={t('auth.username')}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">{t('auth.password')}</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder={t('auth.password')}
                disabled={loading}
              />
            </div>

            <button 
              type="submit" 
              className="login-btn"
              disabled={loading}
            >
              {loading ? t('common.loading') : t('auth.login')}
            </button>
          </form>

          <div className="login-info">
            <p><strong>Demo credentials:</strong></p>
            <p>Username: <code>admin</code></p>
            <p>Password: <code>admin123</code></p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Login