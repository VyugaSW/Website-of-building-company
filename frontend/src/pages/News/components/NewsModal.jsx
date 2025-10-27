import React, { useState, useEffect } from 'react'
import { getImageUrl } from '../../../utils/ImageUtils'
import './NewsModal.css'

const NewsModal = ({ news, onClose }) => {
  const [isClosing, setIsClosing] = useState(false)
  const [imageError, setImageError] = useState(false)

  if (!news) return null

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

  const imageUrl = news.image_url ? getImageUrl(news.image_url) : null

  return (
    <div 
      className={`news-modal-overlay ${isClosing ? 'closing' : ''}`} 
      onClick={handleOverlayClick}
    >
      <div className="news-modal-content">
        <div className="news-modal-header">
          <button className="close-btn" onClick={handleClose} aria-label="Close modal">
            X
          </button>
        </div>
        
        <div className="news-modal-body">
          {imageUrl && !imageError && (
            <div className="modal-image">
              <img 
                src={imageUrl} 
                alt={news.title}
                onError={() => setImageError(true)}
              />
            </div>
          )}
          
          <div className="modal-meta">
            <span className="modal-date">
              {new Date(news.publish_date).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
          
          <h1>{news.title}</h1>
          
          <div className="modal-content">
            {news.content.split('\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default NewsModal