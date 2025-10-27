import React, { useState, useEffect } from 'react'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import './ServicesManager.css'

const ServicesManager = () => {
  const [activeTab, setActiveTab] = useState('hero')
  const [newFeature, setNewFeature] = useState('')

  const { data: heroData, loading: heroLoading, refetch: refetchHero } = useApi(
    apiService.admin.getServicesHero, 
    { title: '', description: '' },
    [activeTab]
  )

  const { data: services = [], loading: servicesLoading, refetch: refetchServices } = useApi(
    apiService.admin.getServices,
    [],
    [activeTab]
  )

  const { data: stats = [], loading: statsLoading, refetch: refetchStats } = useApi(
    apiService.admin.getServiceStats,
    [],
    [activeTab]
  )

  const updateHero = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        description: formData.get('description')
      }

      await apiService.admin.updateServicesHero(data)
      refetchHero()
      alert('Services hero section updated successfully!')
    } catch (err) {
      console.error('Failed to update services hero:', err)
      alert('Failed to update services hero section')
    }
  }

  const addService = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const features = formData.get('features').split('\n').filter(f => f.trim())
      
      const data = {
        title: formData.get('title'),
        description: formData.get('description'),
        icon: formData.get('icon'),
        features: features,
        order: parseInt(formData.get('order')) || 0,
        is_active: true
      }

      await apiService.admin.createService(data)
      e.target.reset()
      refetchServices()
    } catch (err) {
      console.error('Failed to add service:', err)
      alert('Failed to add service')
    }
  }

  const addServiceStat = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        value: formData.get('value'),
        label: formData.get('label'),
        description: formData.get('description'),
        order: parseInt(formData.get('order')) || 0,
        is_active: true
      }

      await apiService.admin.createServiceStat(data)
      e.target.reset()
      refetchStats()
    } catch (err) {
      console.error('Failed to add service stat:', err)
      alert('Failed to add service stat')
    }
  }

  const deleteService = async (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await apiService.admin.deleteService(id)
        refetchServices()
      } catch (err) {
        console.error('Failed to delete service:', err)
        alert('Failed to delete service')
      }
    }
  }

  const deleteServiceStat = async (id) => {
    if (window.confirm('Are you sure you want to delete this stat?')) {
      try {
        await apiService.admin.deleteServiceStat(id)
        refetchStats()
      } catch (err) {
        console.error('Failed to delete service stat:', err)
        alert('Failed to delete service stat')
      }
    }
  }

  return (
    <div className="services-manager">
      <div className="manager-header">
        <h2>Services Management</h2>
        <p>Manage services page content, services, and statistics</p>
      </div>

      <div className="manager-tabs">
        <button className={`tab-button ${activeTab === 'hero' ? 'active' : ''}`} onClick={() => setActiveTab('hero')}>
          Hero Section
        </button>
        <button className={`tab-button ${activeTab === 'services' ? 'active' : ''}`} onClick={() => setActiveTab('services')}>
          Services
        </button>
        <button className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`} onClick={() => setActiveTab('stats')}>
          Service Stats
        </button>
      </div>

      <div className="tab-content">
        {/* Hero Section Tab */}
        {activeTab === 'hero' && (
          <div className="hero-editor">
            <h3>Edit Services Hero Section</h3>
            {heroLoading && <div className="loading">Loading hero content...</div>}
            <form onSubmit={updateHero} className="editor-form">
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  name="title" 
                  defaultValue={heroData?.title || ''}
                  placeholder="Our Services"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description" 
                  rows="4"
                  defaultValue={heroData?.description || ''}
                  placeholder="Discover our comprehensive range of construction and development services..."
                />
              </div>
              <button type="submit" disabled={heroLoading}>
                {heroLoading ? 'Updating...' : 'Update Hero Section'}
              </button>
            </form>
          </div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div className="services-editor">
            <div className="editor-section">
              <h3>Add New Service</h3>
              <form onSubmit={addService} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Title *</label>
                    <input type="text" name="title" required />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input type="number" name="order" defaultValue="0" />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea name="description" rows="3" required />
                </div>

                <div className="form-group">
                  <label>Features (one per line)</label>
                  <textarea 
                    name="features" 
                    rows="4" 
                    placeholder="Feature 1&#10;Feature 2&#10;Feature 3"
                  />
                </div>

                <button type="submit" disabled={servicesLoading}>
                  {servicesLoading ? 'Adding...' : 'Add Service'}
                </button>
              </form>
            </div>

            <div className="existing-services">
              <h3>Existing Services ({services.length})</h3>
              {servicesLoading && <div className="loading">Loading services...</div>}
              {services.length === 0 && !servicesLoading ? (
                <div className="empty-state">No services yet</div>
              ) : (
                <div className="services-list">
                  {services.map(service => (
                    <div key={service.id} className="service-item">
                      <div className="service-info">
                        <div className="service-header">
                          <span className="service-icon">{service.icon}</span>
                          <h4>{service.title}</h4>
                        </div>
                        <p>{service.description}</p>
                        {service.features && service.features.length > 0 && (
                          <div className="service-features">
                            <strong>Features:</strong>
                            <ul>
                              {service.features.map((feature, index) => (
                                <li key={index}>{feature}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        <span className="service-order">Order: {service.order}</span>
                      </div>
                      <div className="service-actions">
                        <button 
                          className="btn-delete"
                          onClick={() => deleteService(service.id)}
                          disabled={servicesLoading}
                        >
                          {servicesLoading ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="stats-editor">
            <div className="editor-section">
              <h3>Add New Service Stat</h3>
              <form onSubmit={addServiceStat} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Value *</label>
                    <input type="text" name="value" placeholder="50+" required />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input type="number" name="order" defaultValue="0" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Label *</label>
                  <input type="text" name="label" placeholder="Projects Completed" required />
                </div>
                <div className="form-group">
                  <label>Description (optional)</label>
                  <input type="text" name="description" placeholder="Additional context" />
                </div>
                <button type="submit" disabled={statsLoading}>
                  {statsLoading ? 'Adding...' : 'Add Stat'}
                </button>
              </form>
            </div>

            <div className="existing-stats">
              <h3>Existing Service Stats ({stats.length})</h3>
              {statsLoading && <div className="loading">Loading stats...</div>}
              {stats.length === 0 && !statsLoading ? (
                <div className="empty-state">No stats yet</div>
              ) : (
                <div className="stats-grid">
                  {stats.map(stat => (
                    <div key={stat.id} className="stat-item">
                      <div className="stat-info">
                        <h4>{stat.value}</h4>
                        <p>{stat.label}</p>
                        {stat.description && <small>{stat.description}</small>}
                      </div>
                      <div className="stat-actions">
                        <button 
                          className="btn-delete" 
                          onClick={() => deleteServiceStat(stat.id)}
                          disabled={statsLoading}
                        >
                          {statsLoading ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ServicesManager