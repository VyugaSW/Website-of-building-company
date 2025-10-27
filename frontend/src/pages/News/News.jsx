import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { apiService } from '../../services/api'
import NewsModal from './components/NewsModal'
import { getImageUrl } from '../../utils/ImageUtils'
import './News.css'

const News = () => {
  const { t } = useLanguage()
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedNews, setSelectedNews] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [imageErrors, setImageErrors] = useState({})

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    try {
      const response = await apiService.getNews()
      setNews(response.data)
    } catch (error) {
      console.error('Error fetching news:', error)
    } finally {
      setLoading(false)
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

  if (loading) return <div className="loading">Loading news...</div>

  return (
    <div className="news-page">
      <div className="container">
        <div className="page-header">
          <h1>Latest News</h1>
          <p>Stay updated with our latest company news and announcements</p>
        </div>

        <div className="news-grid">
          {news.map(newsItem => {
            const imageUrl = newsItem.image_url ? getImageUrl(newsItem.image_url) : null
            const hasImageError = imageErrors[newsItem.id]
            
            return (
              <div 
                key={newsItem.id} 
                className="news-card"
                onClick={() => handleNewsClick(newsItem)}
              >
                {imageUrl && !hasImageError && (
                  <div className="news-image">
                    <img 
                      src={imageUrl} 
                      alt={newsItem.title}
                      onError={() => handleImageError(newsItem.id)}
                    />
                  </div>
                )}
                
                <div className="news-content">
                  <div className="news-meta">
                    <span className="news-date">
                      {new Date(newsItem.publish_date).toLocaleDateString()}
                    </span>
                  </div>
                  
                  <h3>{newsItem.title}</h3>
                  <p className="news-excerpt">{newsItem.excerpt}</p>
                  
                  <button className="read-more-btn">
                    Read More ?
                  </button>
                </div>
              </div>
            )
          })}
        </div>

        {news.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">??</div>
            <h3>No news yet</h3>
            <p>Check back later for updates</p>
          </div>
        )}
      </div>

      {showModal && selectedNews && (
        <NewsModal
          news={selectedNews}
          onClose={handleCloseModal}
        />
      )}
    </div>
  )
}

export default News