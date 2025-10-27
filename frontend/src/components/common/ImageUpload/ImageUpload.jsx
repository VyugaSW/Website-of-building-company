import React, { useState, useRef, useEffect } from 'react'
import { apiService } from '../../../services/api'
import './ImageUpload.css'

const ImageUpload = ({
  value = '',
  onChange,
  onError,
  fileType = 'image',
  subfolder = 'general',
  className = '',
  disabled = false
}) => {
  const [uploading, setUploading] = useState(false)
  const [showUrlInput, setShowUrlInput] = useState(false)
  const [urlValue, setUrlValue] = useState('')
  const [previewUrl, setPreviewUrl] = useState('')
  const fileInputRef = useRef(null)

  // Update preview URL when value changes
  useEffect(() => {
    if (value) {
      // If it's a relative path, construct full URL
      if (value.startsWith('/static/')) {
        const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
        setPreviewUrl(`${baseUrl}${value}`)
      } else {
        // It's already a full URL (external or absolute)
        setPreviewUrl(value)
      }
    } else {
      setPreviewUrl('')
    }
  }, [value])

  const handleFileUpload = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    setUploading(true)

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('file_type', fileType)
      formData.append('subfolder', subfolder)

      const response = await apiService.admin.uploadFile(formData)
      
      if (response.data.file_path) {
        onChange(response.data.file_path)
      }
    } catch (error) {
      console.error('File upload error:', error)
      onError?.(error.response?.data?.error || 'Upload failed')
    } finally {
      setUploading(false)
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
    }
  }

  const handleUrlSubmit = async () => {
    if (!urlValue.trim()) return

    setUploading(true)

    try {
      const response = await apiService.admin.useFileUrl({
        url: urlValue,
        file_type: fileType
      })

      if (response.data.file_path) {
        onChange(response.data.file_path)
        setShowUrlInput(false)
        setUrlValue('')
      }
    } catch (error) {
      console.error('URL upload error:', error)
      onError?.(error.response?.data?.error || 'Invalid URL')
    } finally {
      setUploading(false)
    }
  }

  const handleRemoveFile = async () => {
    if (!value) return

    // If it's an external URL, just clear it
    if (value.startsWith('http')) {
      onChange('')
      setPreviewUrl('')
      return
    }

    // If it's an uploaded file, delete from server
    try {
      // Extract filename from path (remove '/static/uploads/' prefix)
      const filename = value.replace('/static/uploads/', '')
      await apiService.admin.deleteFile(filename)
      onChange('')
      setPreviewUrl('')
    } catch (error) {
      console.error('File deletion error:', error)
      onError?.(error.response?.data?.error || 'Delete failed')
    }
  }

  // Debug function to check what's happening with the image
  const handleImageError = (e) => {
    console.error('Image failed to load:', {
      previewUrl,
      value,
      src: e.target.src
    })
    e.target.style.display = 'none'
  }

  const handleImageLoad = (e) => {
    console.log('Image loaded successfully:', previewUrl)
    e.target.style.display = 'block'
  }

  return (
    <div className={`image-upload ${className}`}>
      {/* Debug info - remove in production */}
      {process.env.NODE_ENV === 'development' && value && (
        <div style={{ fontSize: '12px', color: '#666', marginBottom: '8px' }}>
          Debug: {value} | Preview: {previewUrl}
        </div>
      )}

      {/* Current Image Preview */}
      {previewUrl && (
        <div className="image-preview">
          <div className="preview-container">
            <img 
              src={previewUrl} 
              alt="Preview" 
              className="preview-image"
              onError={handleImageError}
              onLoad={handleImageLoad}
            />
            {!disabled && (
              <button 
                type="button" 
                className="remove-btn"
                onClick={handleRemoveFile}
                disabled={uploading}
              >
                X
              </button>
            )}
          </div>
          {!previewUrl.startsWith('http') && (
            <div className="preview-info">
              Local file: {value.split('/').pop()}
            </div>
          )}
        </div>
      )}

      {/* Upload Controls */}
      {!disabled && !previewUrl && (
        <div className="upload-controls">
          {/* File Upload */}
          <div className="upload-option">
            <input
              ref={fileInputRef}
              type="file"
              accept={fileType === 'image' ? 'image/*' : '*/*'}
              onChange={handleFileUpload}
              disabled={uploading}
              className="file-input"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="upload-btn">
              {uploading ? 'Uploading...' : 'Upload File'}
            </label>
          </div>

          {/* URL Input */}
          <div className="upload-option">
            {!showUrlInput ? (
              <button
                type="button"
                className="url-btn"
                onClick={() => setShowUrlInput(true)}
                disabled={uploading}
              >
                Use URL
              </button>
            ) : (
              <div className="url-input-container">
                <input
                  type="url"
                  placeholder="Enter image URL..."
                  value={urlValue}
                  onChange={(e) => setUrlValue(e.target.value)}
                  className="url-input"
                  disabled={uploading}
                />
                <div className="url-actions">
                  <button
                    type="button"
                    onClick={handleUrlSubmit}
                    disabled={uploading || !urlValue.trim()}
                    className="submit-btn"
                  >
                    OK
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowUrlInput(false)
                      setUrlValue('')
                    }}
                    disabled={uploading}
                    className="cancel-btn"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Uploading Indicator */}
      {uploading && (
        <div className="uploading-indicator">
          <div className="spinner"></div>
          <span>Processing...</span>
        </div>
      )}
    </div>
  )
}

export default ImageUpload