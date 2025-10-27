// components/ServiceModal/ServiceModal.jsx
import React, { useState, useEffect } from 'react'
import './ServicesModal.css'

const ServicesModal = ({ service, onClose }) => {
  const [isClosing, setIsClosing] = useState(false)

  if (!service) return null

  useEffect(() => {
    document.body.classList.add('modal-open')
    return () => {
      document.body.classList.remove('modal-open')
    }
  }, [])

  const handleClose = () => {
    setIsClosing(true)
    setTimeout(() => {
      onClose()
    }, 200)
    
  }

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      handleClose()
    }
  }

  return (
    <div 
      className={`service-modal-overlay ${isClosing ? 'closing' : ''}`} 
      onClick={handleOverlayClick}
    >
      <div className="service-modal-content">
        <div className="service-modal-header">
          <button className="close-btn" onClick={handleClose} aria-label="Close modal">
            X
          </button>
        </div>
        
        <div className="service-modal-body">        
          <h1>{service.title}</h1>
          
          <div className="modal-description">
            {service.full_description ? (
              service.full_description.split('\n').map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))
            ) : (
              <p>{service.description}</p>
            )}
          </div>

          {service.features && service.features.length > 0 && (
            <div className="modal-features">
              <h3>Key Features</h3>
              <ul>
                {service.features.map((feature, index) => (
                  <li key={index}>{feature}</li>
                ))}
              </ul>
            </div>
          )}

          {service.benefits && service.benefits.length > 0 && (
            <div className="modal-benefits">
              <h3>Benefits</h3>
              <ul>
                {service.benefits.map((benefit, index) => (
                  <li key={index}>{benefit}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="modal-actions">
            <button className="modal-contact-btn" onClick={() => {window.location.href = '/contact'}}>
              Contact Us
            </button>
            <button className="modal-close-btn" onClick={handleClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ServicesModal