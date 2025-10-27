import React from 'react'
import { Routes, Route, Navigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLanguage } from '../../context/LanguageContext'
import AdminDashBoard from './components/AdminDashBoard'
import AboutManager from './components/AboutManager'
import ContactRequests from './components/ContactRequests'
import ProjectsManager from './components/ProjectsManager'
import ServicesManager from './components/ServicesManager'
import ClientsManager from './components/ClientsManager'
import InvestorsManager from './components/InvestorsManager'
import PartnersManager from './components/PartnersManager'
import Settings from './components/Settings'
import UserManagement from './UserManagement/UserManagement'
import ChangePassword from './UserManagement/ChangePassword'
import NewsManager from './components/NewsManager'

import './Admin.css'

const Admin = () => {
  const { user, loading } = useAuth()
  const { t } = useLanguage()
  const location = useLocation()

  if (loading) return <div className="loading">Loading...</div>
  if (!user) return <Navigate to="/login" replace />

  const navItems = [
    { path: '/admin', label: t('admin.dashboard')},
    { path: '/admin/about', label: 'About Page'}, 
    { path: '/admin/contacts', label: t('admin.contacts')},
    { path: '/admin/news', label: 'News Management'},
    { path: '/admin/settings', label: t('admin.settings')},
    { path: '/admin/projects', label: 'Projects Management'},
    { path: '/admin/services', label: 'Services Management'},
    { path: '/admin/clients', label: 'Clients Management'},
    { path: '/admin/investors', label: 'Investors Management'},
    { path: '/admin/partners', label: 'Partners Management'},
    { path: '/admin/users', label: 'Users Management'},
    { path: '/admin/change-password', label: 'Change Password'},
  ]


  const isActiveLink = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin'
    }
    return location.pathname.startsWith(path)
  }

  return (
    <div className="admin">
      <div className="admin-container">
        <div className="admin-header">
          <h1>Admin Panel</h1>
          <p>Manage your website content and settings</p>
        </div>

        <nav className="admin-nav">
          {navItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${isActiveLink(item.path) ? 'active' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="admin-content">
          <Routes>
            <Route path="/" element={<AdminDashBoard />} />
            <Route path="/about" element={<AboutManager />} /> 
            <Route path="/contacts" element={<ContactRequests />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/news" element={<NewsManager />} />
            <Route path="/projects" element={<ProjectsManager />} />
            <Route path="/services" element={<ServicesManager />} />
            <Route path="/clients" element={<ClientsManager />} />
            <Route path="/investors" element={<InvestorsManager />} />
            <Route path="partners" element={<PartnersManager/>} />

            {user.is_super_admin && (
              <Route path="/users" element={<UserManagement />} />
            )}

            <Route path="/change-password" element={<ChangePassword />} />           
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </div>
      </div>
    </div>
  )
}

export default Admin