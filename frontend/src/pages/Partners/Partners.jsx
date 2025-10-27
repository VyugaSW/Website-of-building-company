import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'
import { getImageUrl } from '../../utils/ImageUtils'
import './Partners.css'

const Partners = () => {
  const { t } = useLanguage()
  const { data: partnersData, loading, error, refetch } = useApi(apiService.getPartnersContent, {
    hero: { title: '', description: '' },
    benefits_section: { title: '', description: '' },
    partners: [],
    benefits: []
  })

  const [selectedPartner, setSelectedPartner] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [isClosing, setIsClosing] = useState(false)
  const [imageErrors, setImageErrors] = useState({})

  // Ѕлокируем скролл страницы когда модалка открыта
  useEffect(() => {
    if (showModal) {
      document.body.classList.add('modal-open')
    }
    return () => {
      document.body.classList.remove('modal-open')
    }
  }, [showModal])

  const openPartnerModal = (partner) => {
    setSelectedPartner(partner)
    setShowModal(true)
    setIsClosing(false)
  }

  const closeModal = () => {
    setIsClosing(true)
    setTimeout(() => {
      setShowModal(false)
      setSelectedPartner(null)
    }, 200)
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      closeModal()
    }
  }

  const handleImageError = (partnerId) => {
    setImageErrors(prev => ({
      ...prev,
      [partnerId]: true
    }))
  }

  if (loading) return (
    <div className="partners">
      <div className="container">
        <div className="loading">Loading partners content...</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="partners">
      <div className="container">
        <div className="error">
          Error loading partners content. 
          <button onClick={refetch}>Try Again</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="partners">
      <div className="container">
        {/* Hero Section */}
        <div className="page-header">
          <h1>{partnersData.hero?.title || t('nav.partners')}</h1>
          {partnersData.hero?.description && (
            <p>{partnersData.hero.description}</p>
          )}
        </div>

        {/* Partners Grid */}
        <section className="partners-section">
          <div className="partners-grid">
            {partnersData.partners && partnersData.partners.length > 0 ? (
              partnersData.partners.map(partner => {
                const logoUrl = partner.logo_url ? getImageUrl(partner.logo_url) : null
                const hasImageError = imageErrors[partner.id]
                
                return (
                  <div 
                    key={partner.id} 
                    className="partner-card"
                    onClick={() => openPartnerModal(partner)}
                  >
                    {logoUrl && !hasImageError && (
                      <div className="partner-logo">
                        <img 
                          src={logoUrl} 
                          alt={partner.name} 
                          onError={() => handleImageError(partner.id)}
                        />
                      </div>
                    )}
                    <div className="partner-info">
                      <h3>{partner.name}</h3>
                      <p>{partner.description}</p>
                      {partner.partnership_since && (
                        <div className="partner-since">
                          Partner since {partner.partnership_since}
                        </div>
                      )}
                    </div>
                  </div>
                )
              })
            ) : (
              <div className="empty-state">
                <p>No partners available yet</p>
              </div>
            )}
          </div>
        </section>

        {/* Partnership Benefits */}
        <section className="benefits-section">
          <h2>{partnersData.benefits_section?.title || 'Partnership Benefits'}</h2>
          {partnersData.benefits_section?.description && (
            <p className="section-description">{partnersData.benefits_section.description}</p>
          )}
          <div className="benefits-grid">
            {partnersData.benefits && partnersData.benefits.length > 0 ? (
              partnersData.benefits.map(benefit => (
                <div key={benefit.id} className="benefit-card">
                  <h3>{benefit.title}</h3>
                  <p>{benefit.description}</p>
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>Partnership benefits will be added here</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Partner Modal */}
      {showModal && selectedPartner && (
        <div 
          className={`partner-modal-overlay ${isClosing ? 'closing' : ''}`} 
          onClick={handleOverlayClick}
        >
          <div className="partner-modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="partner-modal-header">
              <button className="close-btn" onClick={closeModal}>?</button>
            </div>
            
            <div className="partner-modal-body">
              <div className="partner-modal-hero">
                {selectedPartner.logo_url && (
                  <div className="partner-modal-logo">
                    <img 
                      src={getImageUrl(selectedPartner.logo_url)} 
                      alt={selectedPartner.name}
                      onError={(e) => {
                        e.target.style.display = 'none'
                      }}
                    />
                  </div>
                )}
                
                <div className="partner-modal-meta">
                  {selectedPartner.partner_type && (
                    <span className="partner-type">{selectedPartner.partner_type}</span>
                  )}
                  {selectedPartner.partnership_since && (
                    <span className="partner-since">
                      Partner since {selectedPartner.partnership_since}
                    </span>
                  )}
                </div>
              </div>

              <h1>{selectedPartner.name}</h1>
              
              <div className="partner-modal-content">
                <p>{selectedPartner.description}</p>
              </div>

              {selectedPartner.services && selectedPartner.services.length > 0 && (
                <div className="partner-services">
                  <h3>Services Provided</h3>
                  <ul className="services-list">
                    {selectedPartner.services.map((service, index) => (
                      <li key={index}>{service}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="partner-contact">
                <h3>Contact Information</h3>
                <div className="contact-info">
                  {selectedPartner.email && (
                    <div className="contact-item">
                      <strong>Email:</strong> {selectedPartner.email}
                    </div>
                  )}
                  {selectedPartner.phone && (
                    <div className="contact-item">
                      <strong>Phone:</strong> {selectedPartner.phone}
                    </div>
                  )}
                  {selectedPartner.additional_info && (
                    <div className="contact-item">
                      {selectedPartner.additional_info}
                    </div>
                  )}
                </div>
                {selectedPartner.website_url && (
                  <div className="website-link">
                    <a 
                      href={selectedPartner.website_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="website-btn"
                    >
                      Visit Website
                    </a>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Partners