import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { apiService } from '../../services/api'
import NewsModal from '../News/components/NewsModal'
import { getImageUrl } from '../../utils/ImageUtils'
import './Home.css'

const Home = () => {
  const { t } = useLanguage()
  const [recentNews, setRecentNews] = useState([])
  const [selectedNews, setSelectedNews] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [imageErrors, setImageErrors] = useState({})

  useEffect(() => {
    fetchRecentNews()
  }, [])

  const fetchRecentNews = async () => {
    try {
      const response = await apiService.getRecentNews()
      setRecentNews(response.data)
    } catch (error) {
      console.error('Error fetching recent news:', error)
    }
  }

  const handleNewsClick = (newsItem) => {
    setSelectedNews(newsItem)
    setShowModal(true)
  }

  const handleCloseModal = () => {
    setShowModal(false)
    setSelectedNews(null)
  }

  const handleImageError = (newsId) => {
    setImageErrors(prev => ({
      ...prev,
      [newsId]: true
    }))
  }

  return (
    <div className="home">
      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1>Welcome to MyCompany</h1>
          <p>Leading construction company with years of experience in building excellence</p>
          <button className="cta-button">{t('common.learnMore')}</button>
        </div>
      </section>

      {/* Recent News Section */}
      {recentNews.length > 0 && (
        <section className="recent-news-section">
          <div className="container">
            <h2>Latest News</h2>
            <div className="recent-news-grid">
              {recentNews.map(newsItem => {
                const imageUrl = newsItem.image_url ? getImageUrl(newsItem.image_url) : null
                const hasImageError = imageErrors[newsItem.id]
                
                return (
                  <div 
                    key={newsItem.id} 
                    className="recent-news-card"
                    onClick={() => handleNewsClick(newsItem)}
                  >
                    {imageUrl && !hasImageError && (
                      <div className="recent-news-image">
                        <img 
                          src={imageUrl} 
                          alt={newsItem.title}
                          onError={() => handleImageError(newsItem.id)}
                        />
                      </div>
                    )}
                    
                    <div className="recent-news-content">
                      <h3>{newsItem.title}</h3>
                      <p>{newsItem.excerpt}</p>
                      <span className="news-date">
                        {new Date(newsItem.publish_date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </section>
      )}

      {/* Features Section */}
      <section className="features-section">
        <div className="container">
          <h2>Why Choose Us</h2>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">??</div>
              <h3>Expert Team</h3>
              <p>Our experienced professionals deliver quality results on time and within budget.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">?</div>
              <h3>Fast Delivery</h3>
              <p>Efficient project management ensures timely completion of all construction projects.</p>
            </div>
            <div className="feature-card">
              <div className="feature-icon">?</div>
              <h3>Quality Materials</h3>
              <p>We use only the highest quality materials from trusted suppliers and partners.</p>
            </div>
          </div>
        </div>
      </section>

      {showModal && selectedNews && (
        <NewsModal
          news={selectedNews}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

export default Home