import React, { useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'
import ServicesModal from './components/ServicesModal'
import './Services.css'

const Services = () => {
  const { t } = useLanguage()
  const { data: servicesData, loading, error, refetch } = useApi(apiService.getServices, {
    hero: { title: '', description: '' },
    services: [],
    stats: []
  })

  const [selectedService, setSelectedService] = useState(null)
  const [showModal, setShowModal] = useState(false)

  if (loading) return (
    <div className="services">
      <div className="container">
        <div className="loading">Loading services...</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="services">
      <div className="container">
        <div className="error">
          Error loading services. 
          <button onClick={refetch}>Try Again</button>
        </div>
      </div>
    </div>
  )

  const handleLearnMore = (service) => {
    setSelectedService(service)
    setShowModal(true)
  }

  const handleContact = () => {
    window.location.href = '/contact'
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedService(null)
  }

  return (
    <div className="services">
      <div className="container">
        {/* Hero Section */}
        <div className="page-header">
          <h1>{servicesData.hero?.title || t('nav.services')}</h1>
          {servicesData.hero?.description && (
            <p>{servicesData.hero.description}</p>
          )}
        </div>

        {/* Services Grid */}
        <div className="services-grid">
          {servicesData.services && servicesData.services.length > 0 ? (
            servicesData.services.map(service => (
              <div key={service.id} className="service-card">
                <div className="service-content">
                  <h3>{service.title}</h3>
                  <p>{service.short_description || service.description}</p>
                  
                  {service.features && service.features.length > 0 && (
                    <ul className="service-features">
                      {service.features.slice(0, 3).map((feature, index) => (
                        <li key={index}>{feature}</li>
                      ))}
                      {service.features.length > 3 && (
                        <li className="more-features">+{service.features.length - 3} more</li>
                      )}
                    </ul>
                  )}
                  
                  <div className="service-actions">
                    <button 
                      className="service-btn learn-more-btn"
                      onClick={() => handleLearnMore(service)}
                    >
                      Learn More
                    </button>
                    <button 
                      className="service-btn contact-btn"
                      onClick={handleContact}
                    >
                      Get Started
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <h3>No services available</h3>
              <p>Services will appear here once added in the admin panel.</p>
            </div>
          )}
        </div>

        {/* Services Statistics */}
        {servicesData.stats && servicesData.stats.length > 0 && (
          <div className="services-stats">
            {servicesData.stats.map(stat => (
              <div key={stat.id} className="stat-card">
                <div className="stat-number">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
                {stat.description && (
                  <div className="stat-description">{stat.description}</div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Service Modal */}
        {showModal && selectedService && (
          <ServicesModal
            service={selectedService}
            onClose={handleCloseModal}
          />
        )}
      </div>
    </div>
  )
}

export default Services