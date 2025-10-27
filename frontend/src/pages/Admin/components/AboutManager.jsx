import React, { useState, useEffect } from 'react'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import ImageUpload from '../../../components/common/ImageUpload/ImageUpload'
import { getImageUrl } from '../../../utils/ImageUtils'
import './AboutManager.css'

const AboutManager = () => {
  const [activeTab, setActiveTab] = useState('hero')
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [newBlockData, setNewBlockData] = useState({
    title: '',
    content: '',
    image_url: '',
    order: 0
  })
  const [imageErrors, setImageErrors] = useState({})

  const { data: heroData, loading: heroLoading, refetch: refetchHero } = useApi(
    apiService.admin.getAboutHero, 
    { title: '', description: '' },
    [refreshTrigger]
  )

  const { data: blocksData = [], loading: blocksLoading, refetch: refetchBlocks } = useApi(
    apiService.admin.getContentBlocks,
    [],
    [refreshTrigger]
  )

  const { data: statsData = [], loading: statsLoading, refetch: refetchStats } = useApi(
    apiService.admin.getStats,
    [],
    [refreshTrigger]
  )

  const handleImageError = (blockId) => {
    setImageErrors(prev => ({
      ...prev,
      [blockId]: true
    }))
  }

  const refreshAll = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  const updateHero = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        description: formData.get('description')
      }

      await apiService.admin.updateAboutHero(data)
      refetchHero()
      alert('About hero section updated successfully!')
    } catch (err) {
      console.error('Failed to update hero:', err)
      alert('Failed to update hero section')
    }
  }

  const addContentBlock = async (e) => {
    e.preventDefault()
    try {
      const data = {
        title: newBlockData.title,
        content: newBlockData.content,
        image_url: newBlockData.image_url,
        order: parseInt(newBlockData.order) || 0,
        is_active: true
      }

      await apiService.admin.createContentBlock(data)
      setNewBlockData({ title: '', content: '', image_url: '', order: 0 })
      refetchBlocks()
    } catch (err) {
      console.error('Failed to add content block:', err)
      alert('Failed to add content block')
    }
  }

  const addStat = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        value: formData.get('value'),
        label: formData.get('label'),
        description: formData.get('description'),
        order: parseInt(formData.get('order')) || 0,
        is_active: true
      }

      await apiService.admin.createStat(data)
      e.target.reset()
      refetchStats()
    } catch (err) {
      console.error('Failed to add stat:', err)
      alert('Failed to add stat')
    }
  }

  const deleteContentBlock = async (id) => {
    if (window.confirm('Are you sure you want to delete this content block?')) {
      try {
        await apiService.admin.deleteContentBlock(id)
        refetchBlocks()
      } catch (err) {
        console.error('Failed to delete content block:', err)
        alert('Failed to delete content block')
      }
    }
  }

  const deleteStat = async (id) => {
    if (window.confirm('Are you sure you want to delete this stat?')) {
      try {
        await apiService.admin.deleteStat(id)
        refetchStats()
      } catch (err) {
        console.error('Failed to delete stat:', err)
        alert('Failed to delete stat')
      }
    }
  }

  const handleNewBlockChange = (field, value) => {
    setNewBlockData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const isLoading = heroLoading || blocksLoading || statsLoading

  return (
    <div className="about-manager">
      <div className="manager-header">
        <h2>About Page Management</h2>
        <p>Manage hero section, content blocks, and company statistics</p>
        <button 
          onClick={refreshAll} 
          className="btn"
          style={{ marginTop: '10px' }}
          disabled={isLoading}
        >
          {isLoading ? 'Refreshing...' : 'Refresh All'}
        </button>
      </div>

      <div className="manager-tabs">
        <button 
          className={`tab-button ${activeTab === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveTab('hero')}
        >
          Hero Section
        </button>
        <button 
          className={`tab-button ${activeTab === 'content' ? 'active' : ''}`}
          onClick={() => setActiveTab('content')}
        >
          Content Blocks
        </button>
        <button 
          className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Company Stats
        </button>
      </div>

      <div className="tab-content">
        {/* Hero Section Tab */}
        {activeTab === 'hero' && (
          <div className="hero-editor">
            <h3>Edit Hero Section</h3>
            {heroLoading && <div className="loading">Loading hero content...</div>}
            <form onSubmit={updateHero} className="editor-form">
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  name="title" 
                  defaultValue={heroData?.title || ''}
                  placeholder="About Our Company"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description" 
                  rows="4"
                  defaultValue={heroData?.description || ''}
                  placeholder="Brief description about your company..."
                />
              </div>
              <button type="submit" disabled={heroLoading}>
                {heroLoading ? 'Updating...' : 'Update Hero Section'}
              </button>
            </form>
          </div>
        )}

        {/* Content Blocks Tab */}
        {activeTab === 'content' && (
          <div className="content-blocks-editor">
            <div className="editor-section">
              <h3>Add New Content Block</h3>
              <form onSubmit={addContentBlock} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Title</label>
                    <input 
                      type="text" 
                      value={newBlockData.title}
                      onChange={(e) => handleNewBlockChange('title', e.target.value)}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input 
                      type="number" 
                      value={newBlockData.order}
                      onChange={(e) => handleNewBlockChange('order', e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Content</label>
                  <textarea 
                    value={newBlockData.content}
                    onChange={(e) => handleNewBlockChange('content', e.target.value)}
                    rows="4" 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Image</label>
                  <ImageUpload
                    value={newBlockData.image_url}
                    onChange={(url) => handleNewBlockChange('image_url', url)}
                    fileType="image"
                    subfolder="about"
                  />
                </div>
                <button type="submit" disabled={blocksLoading}>
                  {blocksLoading ? 'Adding...' : 'Add Content Block'}
                </button>
              </form>
            </div>

            <div className="existing-blocks">
              <h3>Existing Content Blocks</h3>
              {blocksLoading && <div className="loading">Loading content blocks...</div>}
              {blocksData.length === 0 && !blocksLoading ? (
                <div className="empty-state">No content blocks yet</div>
              ) : (
                blocksData.map(block => {
                  const imageUrl = block.image_url ? getImageUrl(block.image_url) : null
                  const hasImageError = imageErrors[block.id]
                  
                  return (
                    <div key={block.id} className="content-block-item">
                      <div className="block-info">
                        <h4>{block.title}</h4>
                        <p>{block.content}</p>
                        <span>Order: {block.order}</span>
                        {imageUrl && !hasImageError && (
                          <div className="block-image-preview">
                            <img 
                              src={imageUrl} 
                              alt={block.title}
                              onError={() => handleImageError(block.id)}
                            />
                          </div>
                        )}
                        {block.image_url && hasImageError && (
                          <div className="image-error">
                            <small>Image failed to load: {block.image_url}</small>
                          </div>
                        )}
                      </div>
                      <div className="block-actions">
                        <button 
                          className="btn-delete"
                          onClick={() => deleteContentBlock(block.id)}
                          disabled={blocksLoading}
                        >
                          {blocksLoading ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>
        )}

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="stats-editor">
            <div className="editor-section">
              <h3>Add New Stat</h3>
              <form onSubmit={addStat} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Value</label>
                    <input type="text" name="value" placeholder="50+" required />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input type="number" name="order" defaultValue="0" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Label</label>
                  <input type="text" name="label" placeholder="Completed Projects" required />
                </div>
                <div className="form-group">
                  <label>Description (optional)</label>
                  <input type="text" name="description" placeholder="Additional context" />
                </div>
                <button type="submit" disabled={statsLoading}>
                  {statsLoading ? 'Adding...' : 'Add Stat'}
                </button>
              </form>
            </div>

            <div className="existing-stats">
              <h3>Existing Stats</h3>
              {statsLoading && <div className="loading">Loading stats...</div>}
              {statsData.length === 0 && !statsLoading ? (
                <div className="empty-state">No stats yet</div>
              ) : (
                <div className="stats-grid">
                  {statsData.map(stat => (
                    <div key={stat.id} className="stat-item">
                      <div className="stat-info">
                        <h4>{stat.value}</h4>
                        <p>{stat.label}</p>
                        {stat.description && <small>{stat.description}</small>}
                      </div>
                      <div className="stat-actions">
                        <button 
                          className="btn-delete" 
                          onClick={() => deleteStat(stat.id)}
                          disabled={statsLoading}
                        >
                          {statsLoading ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AboutManager