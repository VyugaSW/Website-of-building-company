import React, { useState, useEffect } from 'react'
import { apiService } from '../../../services/api'
import ImageUpload from '../../../components/common/ImageUpload/ImageUpload'
import './NewsModal.css'

const NewsModal = ({ news, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    excerpt: '',
    image_url: '',
    is_published: false
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (news) {
      setFormData({
        title: news.title || '',
        content: news.content || '',
        excerpt: news.excerpt || '',
        image_url: news.image_url || '',
        is_published: news.is_published || false
      })
    }
  }, [news])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (news) {
        await apiService.admin.updateNews(news.id, formData)
      } else {
        await apiService.admin.createNews(formData)
      }
      onSave()
    } catch (error) {
      console.error('Error saving news:', error)
      setError(error.response?.data?.message || 'Failed to save news')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  const handleImageChange = (imageUrl) => {
    setFormData(prev => ({
      ...prev,
      image_url: imageUrl
    }))
  }

  const handleImageError = (errorMessage) => {
    setError(errorMessage)
  }

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <div className="modal-header">
          <h2>{news ? 'Edit News' : 'Create News'}</h2>
          <button className="close-btn" onClick={onClose}>?</button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Excerpt</label>
            <textarea
              name="excerpt"
              value={formData.excerpt}
              onChange={handleChange}
              rows="3"
              placeholder="Brief description (optional)"
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Content *</label>
            <textarea
              name="content"
              value={formData.content}
              onChange={handleChange}
              rows="6"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label>Featured Image</label>
            <ImageUpload
              value={formData.image_url}
              onChange={handleImageChange}
              onError={handleImageError}
              fileType="image"
              subfolder="news"
              disabled={loading}
            />
            <div className="help-text">
              Upload an image or provide URL. Supported formats: PNG, JPG, JPEG, GIF, WEBP
            </div>
          </div>

          <div className="form-group checkbox">
            <label>
              <input
                type="checkbox"
                name="is_published"
                checked={formData.is_published}
                onChange={handleChange}
                disabled={loading}
              />
              Publish immediately
            </label>
          </div>

          <div className="modal-actions">
            <button 
              type="button" 
              className="btn-cancel" 
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="btn-save" 
              disabled={loading}
            >
              {loading ? 'Saving...' : (news ? 'Update' : 'Create')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default NewsModal