export const APP_NAME = import.meta.env.VITE_APP_NAME || 'MyCompany'

export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    ME: '/auth/me',
    REGISTER: '/auth/register'
  },
  SECTIONS: '/sections',
  CONTACT: '/contact',
  ADMIN: {
    SECTIONS: '/admin/sections',
    CONTACT_REQUESTS: '/admin/contact-requests',
    SETTINGS: '/admin/settings'
  }
}

export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark'
}

export const LANGUAGES = {
  EN: 'en',
  RU: 'ru'
}