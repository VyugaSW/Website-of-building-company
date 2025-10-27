import React, { useState } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'
import ServicesModal from '../Services/components/ServicesModal' 
import './Clients.css'

const Clients = () => {
  const { t } = useLanguage()
  const { data: clientsData, loading, error, refetch } = useApi(apiService.getClientsContent, {
    hero: { title: '', description: '' },
    process_section: { title: '', description: '' },
    faq_section: { title: '', description: '' },
    services: [],
    process_steps: [],
    faqs: []
  })

  const [selectedService, setSelectedService] = useState(null)
  const [showModal, setShowModal] = useState(false)

  // Функция для преобразования features в массив
  const parseFeatures = (features) => {
    if (!features) return []
    if (Array.isArray(features)) return features
    try {
      return JSON.parse(features)
    } catch (e) {
      console.error('Error parsing features:', e)
      return []
    }
  }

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

  if (loading) return (
    <div className="clients">
      <div className="container">
        <div className="loading">Loading clients content...</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="clients">
      <div className="container">
        <div className="error">
          Error loading clients content. 
          <button onClick={refetch}>Try Again</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="clients">
      <div className="container">
        {/* Hero Section */}
        <div className="page-header">
          <h1>{clientsData.hero?.title || t('nav.clients')}</h1>
          {clientsData.hero?.description && (
            <p>{clientsData.hero.description}</p>
          )}
        </div>

        {/* Services Section */}
        <section className="services-section">
          <h2>Our Services</h2>
          {clientsData.process_section?.description && (
            <p className="section-description">{clientsData.process_section.description}</p>
          )}
          <div className="services-grid">
            {clientsData.services && clientsData.services.length > 0 ? (
              clientsData.services.map(service => {
                const features = parseFeatures(service.features)
                return (
                  <div key={service.id} className="service-card">
                    <div className="service-content">
                      <h3>{service.title}</h3>
                      <p>{service.short_description || service.description}</p>
                      
                      {features.length > 0 && (
                        <ul className="service-features">
                          {features.slice(0, 3).map((feature, index) => (
                            <li key={index}>{feature}</li>
                          ))}
                          {features.length > 3 && (
                            <li className="more-features">+{features.length - 3} more</li>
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
                )
              })
            ) : (
              <div className="empty-state">
                <h3>No services available</h3>
                <p>Services will appear here once added in the admin panel.</p>
              </div>
            )}
          </div>
        </section>

        {/* Process Section */}
        <section className="process-section">
          <h2>{clientsData.process_section?.title || 'Our Process'}</h2>
          {clientsData.process_section?.description && (
            <p className="section-description">{clientsData.process_section.description}</p>
          )}
          <div className="process-timeline">
            {clientsData.process_steps && clientsData.process_steps.length > 0 ? (
              clientsData.process_steps.map((step, index) => (
                <div key={step.id} className="process-step">
                  <div className="step-number">{step.step_number}</div>
                  <div className="step-content">
                    <h3>{step.title}</h3>
                    <p>{step.description}</p>
                  </div>
                  {index < clientsData.process_steps.length - 1 && <div className="step-connector"></div>}
                </div>
              ))
            ) : (
              <div className="empty-state">
                <h3>No process steps available</h3>
                <p>Process steps will be added here once available.</p>
              </div>
            )}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="faq-section">
          <h2>{clientsData.faq_section?.title || 'Frequently Asked Questions'}</h2>
          {clientsData.faq_section?.description && (
            <p className="section-description">{clientsData.faq_section.description}</p>
          )}
          <div className="faq-grid">
            {clientsData.faqs && clientsData.faqs.length > 0 ? (
              clientsData.faqs.map(faq => (
                <div key={faq.id} className="faq-item">
                  <div className="faq-content">
                    <h3>{faq.question}</h3>
                    <p>{faq.answer}</p>
                  </div>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <h3>No FAQs available</h3>
                <p>FAQ items will be added here once available.</p>
              </div>
            )}
          </div>
        </section>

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

export default Clients