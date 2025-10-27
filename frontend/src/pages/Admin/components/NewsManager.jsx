import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { apiService } from '../../../services/api'
import NewsModal from './NewsModal'
import { getImageUrl, getFallbackImage } from '../../../utils/ImageUtils'
import './NewsManager.css'

const NewsManager = () => {
  const { t } = useLanguage()
  const [news, setNews] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingNews, setEditingNews] = useState(null)
  const [imageErrors, setImageErrors] = useState({})

  useEffect(() => {
    fetchNews()
  }, [])

  const fetchNews = async () => {
    try {
      const response = await apiService.admin.getNews()
      setNews(response.data)
    } catch (error) {
      console.error('Error fetching news:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreate = () => {
    setEditingNews(null)
    setShowModal(true)
  }

  const handleEdit = (newsItem) => {
    setEditingNews(newsItem)
    setShowModal(true)
  }

  const handleDelete = async (newsId) => {
    if (window.confirm('Are you sure you want to delete this news?')) {
      try {
        await apiService.admin.deleteNews(newsId)
        fetchNews()
      } catch (error) {
        console.error('Error deleting news:', error)
      }
    }
  }

  const handleModalClose = () => {
    setShowModal(false)
    setEditingNews(null)
    fetchNews()
  }

  const togglePublish = async (newsItem) => {
    try {
      await apiService.admin.updateNews(newsItem.id, {
        ...newsItem,
        is_published: !newsItem.is_published
      })
      fetchNews()
    } catch (error) {
      console.error('Error updating news:', error)
    }
  }

  const handleImageError = (newsId) => {
    setImageErrors(prev => ({
      ...prev,
      [newsId]: true
    }))
  }

  if (loading) return <div className="loading">Loading news...</div>

  return (
    <div className="news-manager">
      <div className="manager-header">
        <h1>News Management</h1>
        <p>Create, edit and publish news articles</p>
      </div>

      <div className="news-actions">
        <button className="btn-primary" onClick={handleCreate}>
          + Create News
        </button>
      </div>

      <div className="news-list">
        {news.map(newsItem => {
          const imageUrl = newsItem.image_url ? getImageUrl(newsItem.image_url) : null
          const hasImageError = imageErrors[newsItem.id]
          
          return (
            <div key={newsItem.id} className="news-card">
              <div className="news-image">
                {imageUrl && !hasImageError ? (
                  <img 
                    src={imageUrl} 
                    alt={newsItem.title}
                    onError={() => handleImageError(newsItem.id)}
                  />
                ) : (
                  <div className="no-image">No Image</div>
                )}
              </div>
              
              <div className="news-content">
                <h3>{newsItem.title}</h3>
                <p className="news-excerpt">{newsItem.excerpt}</p>
                <div className="news-meta">
                  <span className={`status ${newsItem.is_published ? 'published' : 'draft'}`}>
                    {newsItem.is_published ? 'Published' : 'Draft'}
                  </span>
                  <span className="date">
                    {new Date(newsItem.publish_date).toLocaleDateString()}
                  </span>
                </div>
              </div>

              <div className="news-actions">
                <button 
                  className="btn-secondary"
                  onClick={() => togglePublish(newsItem)}
                >
                  {newsItem.is_published ? 'Unpublish' : 'Publish'}
                </button>
                <button 
                  className="btn-edit"
                  onClick={() => handleEdit(newsItem)}
                >
                  Edit
                </button>
                <button 
                  className="btn-delete"
                  onClick={() => handleDelete(newsItem.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          )
        })}
      </div>

      {showModal && (
        <NewsModal
          news={editingNews}
          onClose={handleModalClose}
          onSave={handleModalClose}
        />
      )}
    </div>
  )
}

export default NewsManager