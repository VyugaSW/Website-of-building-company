import axios from 'axios'

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
})

// Интерцептор для добавления токена с логированием
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log('?? Sending request with token:', token.substring(0, 20) + '...')
    } else {
      console.log('?? No token found for request')
    }
    return config
  },
  (error) => {
    console.error('?? Request interceptor error:', error)
    return Promise.reject(error)
  }
)

// Интерцептор для обработки ответов с логированием
api.interceptors.response.use(
  (response) => {
    console.log('? Response received:', response.status, response.config.url)
    return response
  },
  (error) => {
    console.error('?? Response error:', error.response?.status, error.config?.url)
    console.error('Error details:', error.response?.data)
    
    if (error.response?.status === 401 || error.response?.status === 422) {
      console.log('?? Removing invalid token')
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const apiService = {
  // Auth
  login: (data) => api.post('/auth/login', data),
  getCurrentUser: () => api.get('/auth/me'),
  changePassword: (data) => api.post('/auth/change-password', data),
  confirmEmail: (token) => api.post(`/auth/confirm-email/${token}`),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  
  // Contact
  sendContact: (data) => api.post('/contact', data),

  // CAPTCHA
  getRecaptchaConfig: () => api.get('/recaptcha/config'),

  // About
  getAboutContent: () => api.get('/about'),

  // Projects
  getProjects: () => api.get('/projects'),

  // Services
  getServices: () => api.get('/services'),

  // News
  getNews: () => api.get('/news'),
  getRecentNews: () => api.get('/news/recent'),
  
  // Settings
  getSettings: () => api.get('/settings'),

  // Clients
  getClientsContent: () => api.get('/clients'),

  // Investors
  getInvestorsContent: () => api.get('/investors'),

  // Partners
  getPartnersContent: () => api.get('/partners'),

  // Admin endpoints
  admin: {
    getUsers: () => api.get('/admin/users'),
    createUser: (data) => api.post('/admin/users', data),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
    resetUserPassword: (id) => api.post(`/admin/users/${id}/reset-password`),

    updateSettings: (key, value) => api.put(`/admin/settings/${key}`, { value }),

    getNews: () => api.get('/admin/news'),
    createNews: (data) => api.post('/admin/news', data),
    updateNews: (id, data) => api.put(`/admin/news/${id}`, data),
    deleteNews: (id) => api.delete(`/admin/news/${id}`),
    
    getActivityLog: () => api.get('/admin/activity-log'),
    getContactRequests: () => api.get('/admin/contact-requests'),
    deleteContactRequest: (id) => api.delete(`/admin/contact-requests/${id}`),

    getSettings: () => api.get('/admin/settings'),
    updateSettings: (key, value) => api.put(`/admin/settings/${key}`, { value }),
    updateContactRequestStatus: (id, data) => api.put(`/admin/contact-requests/${id}/status`, data),

    clearActivityLog: () => api.delete('/admin/activity-log/clear'),

    
    getAboutHero: () => api.get('/admin/about/hero'),
    updateAboutHero: (data) => api.put('/admin/about/hero', data), 
    
    getContentBlocks: () => api.get('/admin/about/content-blocks'),
    createContentBlock: (data) => api.post('/admin/about/content-blocks', data),
    updateContentBlock: (id, data) => api.put(`/admin/about/content-blocks/${id}`, data),
    deleteContentBlock: (id) => api.delete(`/admin/about/content-blocks/${id}`),
    
    getStats: () => api.get('/admin/about/stats'),
    createStat: (data) => api.post('/admin/about/stats', data),
    updateStat: (id, data) => api.put(`/admin/about/stats/${id}`, data),
    deleteStat: (id) => api.delete(`/admin/about/stats/${id}`),

    // Projects Hero Management
    getProjectsHero: () => api.get('/admin/projects/hero'),
    updateProjectsHero: (data) => api.put('/admin/projects/hero', data),
    
    // Projects Management
    getProjects: () => api.get('/admin/projects'),
    createProject: (data) => api.post('/admin/projects', data),
    updateProject: (id, data) => api.put(`/admin/projects/${id}`, data),
    deleteProject: (id) => api.delete(`/admin/projects/${id}`),
    
    // Project Stats Management
    getProjectStats: () => api.get('/admin/project-stats'),
    createProjectStat: (data) => api.post('/admin/project-stats', data),
    updateProjectStat: (id, data) => api.put(`/admin/project-stats/${id}`, data),
    deleteProjectStat: (id) => api.delete(`/admin/project-stats/${id}`),

    // Services Hero Management
    getServicesHero: () => api.get('/admin/services/hero'),
    updateServicesHero: (data) => api.put('/admin/services/hero', data),
    
    // Services Management
    getServices: () => api.get('/admin/services'),
    createService: (data) => api.post('/admin/services', data),
    deleteService: (id) => api.delete(`/admin/services/${id}`),
    
    // Service Stats Management
    getServiceStats: () => api.get('/admin/service-stats'),
    createServiceStat: (data) => api.post('/admin/service-stats', data),
    deleteServiceStat: (id) => api.delete(`/admin/service-stats/${id}`),

    // Settings Management
    getSettings: () => api.get('/admin/settings'),
    getSetting: (key) => api.get(`/admin/settings/${key}`),
    updateSetting: (key, value) => api.put(`/admin/settings/${key}`, { value }),
    updateSettingsBulk: (data) => api.put('/admin/settings/bulk', data),

    // Clients Hero Management
    getClientsHero: () => api.get('/admin/clients/hero'),
    updateClientsHero: (data) => api.put('/admin/clients/hero', data),
    
    // Process Section Management
    getProcessSection: () => api.get('/admin/clients/process-section'),
    updateProcessSection: (data) => api.put('/admin/clients/process-section', data),
    
    // FAQ Section Management
    getFAQSection: () => api.get('/admin/clients/faq-section'),
    updateFAQSection: (data) => api.put('/admin/clients/faq-section', data),
    
    // Process Steps Management
    getProcessSteps: () => api.get('/admin/clients/process-steps'),
    createProcessStep: (data) => api.post('/admin/clients/process-steps', data),
    deleteProcessStep: (id) => api.delete(`/admin/clients/process-steps/${id}`),
    
    // FAQ Management
    getFAQs: () => api.get('/admin/clients/faqs'),
    createFAQ: (data) => api.post('/admin/clients/faqs', data),
    deleteFAQ: (id) => api.delete(`/admin/clients/faqs/${id}`),

    // Investors Hero Management
    getInvestorsHero: () => api.get('/admin/investors/hero'),
    updateInvestorsHero: (data) => api.put('/admin/investors/hero', data),
    
    // Investment Terms Management
    getInvestmentTerms: () => api.get('/admin/investors/terms'),
    updateInvestmentTerms: (data) => api.put('/admin/investors/terms', data),
    
    // Financial Metrics Management
    getFinancialMetrics: () => api.get('/admin/investors/financial-metrics'),
    createFinancialMetric: (data) => api.post('/admin/investors/financial-metrics', data),
    deleteFinancialMetric: (id) => api.delete(`/admin/investors/financial-metrics/${id}`),

    // Partners Hero Management
    getPartnersHero: () => api.get('/admin/partners/hero'),
    updatePartnersHero: (data) => api.put('/admin/partners/hero', data),
    
    // Benefits Section Management
    getBenefitsSection: () => api.get('/admin/partners/benefits-section'),
    updateBenefitsSection: (data) => api.put('/admin/partners/benefits-section', data),
    
    // Partners Management
    getPartners: () => api.get('/admin/partners/partners'),
    createPartner: (data) => api.post('/admin/partners/partners', data),
    deletePartner: (id) => api.delete(`/admin/partners/partners/${id}`),
    
    // Partnership Benefits Management
    getPartnershipBenefits: () => api.get('/admin/partners/benefits'),
    createPartnershipBenefit: (data) => api.post('/admin/partners/benefits', data),
    deletePartnershipBenefit: (id) => api.delete(`/admin/partners/benefits/${id}`),

    uploadFile: (formData) => api.post('/admin/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    }),
    
    useFileUrl: (data) => api.post('/admin/upload', data),
    
    deleteFile: (filePath) => api.delete(`/admin/upload/${filePath}`),
  }
}

export default api