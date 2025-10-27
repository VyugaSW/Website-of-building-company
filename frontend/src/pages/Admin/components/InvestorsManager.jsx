import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import './InvestorsManager.css'

const InvestorsManager = () => {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState('hero')

  // Hero Section
  const { data: heroData, loading: heroLoading, refetch: refetchHero } = useApi(
    apiService.admin.getInvestorsHero, 
    { title: '', description: '' },
    [activeTab]
  )

  // Terms Section
  const { data: termsData, loading: termsLoading, refetch: refetchTerms } = useApi(
    apiService.admin.getInvestmentTerms,
    { title: '', content: '' },
    [activeTab]
  )

  // Financial Metrics
  const { data: financialMetrics = [], loading: metricsLoading, refetch: refetchMetrics } = useApi(
    apiService.admin.getFinancialMetrics,
    [],
    [activeTab]
  )

  const updateHero = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        description: formData.get('description')
      }

      await apiService.admin.updateInvestorsHero(data)
      refetchHero()
      alert('Investors hero section updated successfully!')
    } catch (err) {
      console.error('Failed to update investors hero:', err)
      alert('Failed to update investors hero section')
    }
  }

  const updateTerms = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        content: formData.get('content')
      }

      await apiService.admin.updateInvestmentTerms(data)
      refetchTerms()
      alert('Investment terms updated successfully!')
    } catch (err) {
      console.error('Failed to update investment terms:', err)
      alert('Failed to update investment terms')
    }
  }

  const addFinancialMetric = async (e) => {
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

      await apiService.admin.createFinancialMetric(data)
      e.target.reset()
      refetchMetrics()
    } catch (err) {
      console.error('Failed to add financial metric:', err)
      alert('Failed to add financial metric')
    }
  }

  const deleteFinancialMetric = async (id) => {
    if (window.confirm('Are you sure you want to delete this financial metric?')) {
      try {
        await apiService.admin.deleteFinancialMetric(id)
        refetchMetrics()
      } catch (err) {
        console.error('Failed to delete financial metric:', err)
        alert('Failed to delete financial metric')
      }
    }
  }

  const getCurrentLoading = () => {
    if (activeTab === 'hero') return heroLoading
    if (activeTab === 'terms') return termsLoading
    if (activeTab === 'metrics') return metricsLoading
    return false
  }

  const loading = getCurrentLoading()

  return (
    <div className="investors-manager">
      <div className="manager-header">
        <h2>Investors Page Management</h2>
        <p>Manage investors page content, financial metrics, and investment terms</p>
      </div>

      <div className="manager-tabs">
        <button 
          className={`tab-button ${activeTab === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveTab('hero')}
        >
          Hero Section
        </button>
        <button 
          className={`tab-button ${activeTab === 'terms' ? 'active' : ''}`}
          onClick={() => setActiveTab('terms')}
        >
          Investment Terms
        </button>
        <button 
          className={`tab-button ${activeTab === 'metrics' ? 'active' : ''}`}
          onClick={() => setActiveTab('metrics')}
        >
          Financial Metrics
        </button>
      </div>

      <div className="tab-content">
        {/* Hero Section Tab */}
        {activeTab === 'hero' && (
          <div className="hero-editor">
            <h3>Edit Investors Hero Section</h3>
            {heroLoading && <div className="loading">Loading hero content...</div>}
            <form onSubmit={updateHero} className="editor-form">
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  name="title" 
                  defaultValue={heroData?.title || ''}
                  placeholder="For Investors"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description" 
                  rows="4"
                  defaultValue={heroData?.description || ''}
                  placeholder="Investment opportunities and financial information..."
                />
              </div>
              <button type="submit" disabled={heroLoading}>
                {heroLoading ? 'Updating...' : 'Update Hero Section'}
              </button>
            </form>
          </div>
        )}

        {/* Terms Section Tab */}
        {activeTab === 'terms' && (
          <div className="terms-editor">
            <div className="editor-section">
              <h3>Edit Investment Terms & Conditions</h3>
              {termsLoading && <div className="loading">Loading terms content...</div>}
              <form onSubmit={updateTerms} className="editor-form">
                <div className="form-group">
                  <label>Section Title</label>
                  <input 
                    type="text" 
                    name="title" 
                    defaultValue={termsData?.title || ''}
                    placeholder="Investment Terms & Conditions"
                  />
                </div>
                <div className="form-group">
                  <label>Content *</label>
                  <textarea 
                    name="content" 
                    rows="12"
                    defaultValue={termsData?.content || ''}
                    placeholder="Enter detailed investment terms and conditions here...
                    
You can use multiple paragraphs...
                    
• List items with bullet points
• More detailed explanations
• Contact information
                    
Use as much text as needed to explain the investment process."
                    required
                  />
                </div>
                <button type="submit" disabled={termsLoading}>
                  {termsLoading ? 'Updating...' : 'Update Investment Terms'}
                </button>
              </form>
            </div>

            <div className="content-preview">
              <h4>Content Preview</h4>
              <div className="preview-box">
                {termsData?.content ? (
                  <div className="preview-content">
                    {termsData.content.split('\n').map((line, index) => (
                      <div key={index}>
                        {line}
                        {index < termsData.content.split('\n').length - 1 && <br />}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="preview-empty">No content yet. Preview will appear here.</div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Financial Metrics Tab */}
        {activeTab === 'metrics' && (
          <div className="metrics-editor">
            <div className="editor-section">
              <h3>Add New Financial Metric</h3>
              <form onSubmit={addFinancialMetric} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Value *</label>
                    <input 
                      type="text" 
                      name="value" 
                      placeholder="$15.2B" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input type="number" name="order" defaultValue="0" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Label *</label>
                  <input 
                    type="text" 
                    name="label" 
                    placeholder="2023 Revenue" 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label>Description (optional)</label>
                  <input 
                    type="text" 
                    name="description" 
                    placeholder="Additional context or explanation" 
                  />
                </div>
                <button type="submit" disabled={metricsLoading}>
                  {metricsLoading ? 'Adding...' : 'Add Financial Metric'}
                </button>
              </form>
            </div>

            <div className="existing-items">
              <h3>Existing Financial Metrics ({financialMetrics.length})</h3>
              {metricsLoading && <div className="loading">Loading financial metrics...</div>}
              {financialMetrics.length === 0 && !metricsLoading ? (
                <div className="empty-state">No financial metrics yet</div>
              ) : (
                <div className="metrics-grid">
                  {financialMetrics.map(metric => (
                    <div key={metric.id} className="metric-item">
                      <div className="metric-info">
                        <div className="metric-value">{metric.value}</div>
                        <div className="metric-label">{metric.label}</div>
                        {metric.description && (
                          <div className="metric-description">{metric.description}</div>
                        )}
                        <div className="metric-meta">
                          <span>Order: {metric.order}</span>
                        </div>
                      </div>
                      <div className="metric-actions">
                        <button 
                          className="btn-delete"
                          onClick={() => deleteFinancialMetric(metric.id)}
                          disabled={metricsLoading}
                        >
                          {metricsLoading ? 'Deleting...' : 'Delete'}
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

export default InvestorsManager