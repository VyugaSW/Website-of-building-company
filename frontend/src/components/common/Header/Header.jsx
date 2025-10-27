import React from 'react'
import { useState, useEffect } from "react"
import { Link, useLocation } from 'react-router-dom'
import { useTheme } from '../../../context/ThemeContext'
import { useLanguage } from '../../../context/LanguageContext'
import { useAuth } from '../../../context/AuthContext'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import ThemeToggle from '../ThemeToggle/ThemeToggle'
import LanguageSwitcher from '../LanguageSwitcher/LanguageSwitcher'
import './Header.css'

const Header = () => {
  const { t } = useLanguage()
  const { isAuthenticated, logout } = useAuth()
  const location = useLocation()
  const { data: settings } = useApi(apiService.getSettings, {})

  const menuItems = [
    { key: 'home', path: '/' },
    { key: 'news', path: '/news' },
    { key: 'about', path: '/about' },
    { key: 'services', path: '/services' },
    { key: 'projects', path: '/projects' },
    { key: 'clients', path: '/clients' },
    { key: 'investors', path: '/investors' },
    { key: 'partners', path: '/partners' },
    { key: 'contact', path: '/contact' }
  ]

  const isActiveLink = (path) => {
    if (path === '/') {
      return location.pathname === '/'
    }
    return location.pathname.startsWith(path)
  }

  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.dropdown')) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <Link to="/" className="logo-link">
            <h1>MyCompany</h1>
          </Link>
        </div>
        
        <nav className="nav">
          <ul className="nav-list">
            {menuItems.map(item => (
              <li key={item.key} className="nav-item">
                <Link 
                  to={item.path} 
                  className={`nav-link ${isActiveLink(item.path) ? 'active' : ''}`}
                >
                  {t(`nav.${item.key}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="header-controls">
          <ThemeToggle />
          {/* <LanguageSwitcher /> */}
          
          {isAuthenticated ? (
            <div className="auth-controls">
              <div className="dropdown">
                <button className="dropdown-btn" onClick={toggleDropdown}>
                  Admin menu
                </button>
                <div className={`dropdown-content ${isDropdownOpen ? 'show' : ''}`}>
                  <Link to="/admin" className="admin-link" onClick={() => setIsDropdownOpen(false)}>
                    {t('nav.admin')}
                  </Link>
                  <button onClick={() => { logout(); setIsDropdownOpen(false); }} className="logout-btn">
                    {t('nav.logout')}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <Link to="/login" className="login-link">
              {t('nav.login')}
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header