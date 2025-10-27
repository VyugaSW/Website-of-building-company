import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import ImageUpload from '../../../components/common/ImageUpload/ImageUpload'
import { getImageUrl } from '../../../utils/ImageUtils'
import './PartnersManager.css'

const PartnersManager = () => {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState('hero')
  const [newPartnerData, setNewPartnerData] = useState({
    name: '',
    logo_url: '',
    description: '',
    services: '',
    website_url: '',
    email: '',
    phone: '',
    additional_info: '',
    partnership_since: '',
    order: 0
  })
  const [imageErrors, setImageErrors] = useState({})

  // Hero Section
  const { data: heroData, loading: heroLoading, refetch: refetchHero } = useApi(
    apiService.admin.getPartnersHero, 
    { title: '', description: '' },
    [activeTab]
  )

  // Benefits Section
  const { data: benefitsSectionData, loading: benefitsSectionLoading, refetch: refetchBenefitsSection } = useApi(
    apiService.admin.getBenefitsSection,
    { title: '', description: '' },
    [activeTab]
  )

  // Partners
  const { data: partners = [], loading: partnersLoading, refetch: refetchPartners } = useApi(
    apiService.admin.getPartners,
    [],
    [activeTab]
  )

  // Partnership Benefits
  const { data: partnershipBenefits = [], loading: benefitsLoading, refetch: refetchBenefits } = useApi(
    apiService.admin.getPartnershipBenefits,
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

      await apiService.admin.updatePartnersHero(data)
      refetchHero()
      alert('Partners hero section updated successfully!')
    } catch (err) {
      console.error('Failed to update partners hero:', err)
      alert('Failed to update partners hero section')
    }
  }

  const updateBenefitsSection = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        description: formData.get('description')
      }

      await apiService.admin.updateBenefitsSection(data)
      refetchBenefitsSection()
      alert('Benefits section updated successfully!')
    } catch (err) {
      console.error('Failed to update benefits section:', err)
      alert('Failed to update benefits section')
    }
  }

  const addPartner = async (e) => {
    e.preventDefault()
    try {
      const services = newPartnerData.services.split('\n').filter(s => s.trim())
      
      const data = {
        name: newPartnerData.name,
        logo_url: newPartnerData.logo_url,
        description: newPartnerData.description,
        services: services,
        website_url: newPartnerData.website_url,
        email: newPartnerData.email,
        phone: newPartnerData.phone,
        additional_info: newPartnerData.additional_info,
        partnership_since: newPartnerData.partnership_since,
        order: parseInt(newPartnerData.order) || 0,
        is_active: true
      }

      await apiService.admin.createPartner(data)
      setNewPartnerData({
        name: '',
        logo_url: '',
        description: '',
        services: '',
        website_url: '',
        email: '',
        phone: '',
        additional_info: '',
        partnership_since: '',
        order: 0
      })
      refetchPartners()
    } catch (err) {
      console.error('Failed to add partner:', err)
      alert('Failed to add partner')
    }
  }

  const addPartnershipBenefit = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        description: formData.get('description'),
        order: parseInt(formData.get('order')) || 0,
        is_active: true
      }

      await apiService.admin.createPartnershipBenefit(data)
      e.target.reset()
      refetchBenefits()
    } catch (err) {
      console.error('Failed to add partnership benefit:', err)
      alert('Failed to add partnership benefit')
    }
  }

  const deletePartner = async (id) => {
    if (window.confirm('Are you sure you want to delete this partner?')) {
      try {
        await apiService.admin.deletePartner(id)
        refetchPartners()
      } catch (err) {
        console.error('Failed to delete partner:', err)
        alert('Failed to delete partner')
      }
    }
  }

  const deletePartnershipBenefit = async (id) => {
    if (window.confirm('Are you sure you want to delete this partnership benefit?')) {
      try {
        await apiService.admin.deletePartnershipBenefit(id)
        refetchBenefits()
      } catch (err) {
        console.error('Failed to delete partnership benefit:', err)
        alert('Failed to delete partnership benefit')
      }
    }
  }

  const handleNewPartnerChange = (field, value) => {
    setNewPartnerData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleImageError = (partnerId) => {
    setImageErrors(prev => ({
      ...prev,
      [partnerId]: true
    }))
  }

  const getCurrentLoading = () => {
    if (activeTab === 'hero') return heroLoading
    if (activeTab === 'benefits-section') return benefitsSectionLoading
    if (activeTab === 'partners') return partnersLoading
    if (activeTab === 'partnership-benefits') return benefitsLoading
    return false
  }

  const loading = getCurrentLoading()

  return (
    <div className="partners-manager">
      <div className="manager-header">
        <h2>Partners Page Management</h2>
        <p>Manage partners page content, partners list, and partnership benefits</p>
      </div>

      <div className="manager-tabs">
        <button 
          className={`tab-button ${activeTab === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveTab('hero')}
        >
          Hero Section
        </button>
        <button 
          className={`tab-button ${activeTab === 'benefits-section' ? 'active' : ''}`}
          onClick={() => setActiveTab('benefits-section')}
        >
          Benefits Section
        </button>
        <button 
          className={`tab-button ${activeTab === 'partners' ? 'active' : ''}`}
          onClick={() => setActiveTab('partners')}
        >
          Partners
        </button>
        <button 
          className={`tab-button ${activeTab === 'partnership-benefits' ? 'active' : ''}`}
          onClick={() => setActiveTab('partnership-benefits')}
        >
          Partnership Benefits
        </button>
      </div>

      <div className="tab-content">
        {/* Hero Section Tab */}
        {activeTab === 'hero' && (
          <div className="hero-editor">
            <h3>Edit Partners Hero Section</h3>
            {heroLoading && <div className="loading">Loading hero content...</div>}
            <form onSubmit={updateHero} className="editor-form">
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  name="title" 
                  defaultValue={heroData?.title || ''}
                  placeholder="Our Partners"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description" 
                  rows="4"
                  defaultValue={heroData?.description || ''}
                  placeholder="Our trusted partners in delivering excellence..."
                />
              </div>
              <button type="submit" disabled={heroLoading}>
                {heroLoading ? 'Updating...' : 'Update Hero Section'}
              </button>
            </form>
          </div>
        )}

        {/* Benefits Section Tab */}
        {activeTab === 'benefits-section' && (
          <div className="benefits-section-editor">
            <div className="editor-section">
              <h3>Edit Partnership Benefits Section Header</h3>
              {benefitsSectionLoading && <div className="loading">Loading benefits section...</div>}
              <form onSubmit={updateBenefitsSection} className="editor-form">
                <div className="form-group">
                  <label>Section Title</label>
                  <input 
                    type="text" 
                    name="title" 
                    defaultValue={benefitsSectionData?.title || ''}
                    placeholder="Partnership Benefits"
                  />
                </div>
                <div className="form-group">
                  <label>Section Description</label>
                  <textarea 
                    name="description" 
                    rows="3"
                    defaultValue={benefitsSectionData?.description || ''}
                    placeholder="Learn about the advantages of partnering with us..."
                  />
                </div>
                <button type="submit" disabled={benefitsSectionLoading}>
                  {benefitsSectionLoading ? 'Updating...' : 'Update Benefits Section'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Partners Tab */}
        {activeTab === 'partners' && (
          <div className="partners-editor">
            <div className="editor-section">
              <h3>Add New Partner</h3>
              <form onSubmit={addPartner} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Partner Name *</label>
                    <input 
                      type="text" 
                      value={newPartnerData.name}
                      onChange={(e) => handleNewPartnerChange('name', e.target.value)}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input 
                      type="number" 
                      value={newPartnerData.order}
                      onChange={(e) => handleNewPartnerChange('order', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Partner Logo</label>
                  <ImageUpload
                    value={newPartnerData.logo_url}
                    onChange={(url) => handleNewPartnerChange('logo_url', url)}
                    fileType="image"
                    subfolder="partners"
                  />
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea 
                    value={newPartnerData.description}
                    onChange={(e) => handleNewPartnerChange('description', e.target.value)}
                    rows="3" 
                    placeholder="Brief description of the partner company..."
                    required 
                  />
                </div>

                <div className="form-group">
                  <label>Services Provided (one per line) *</label>
                  <textarea 
                    value={newPartnerData.services}
                    onChange={(e) => handleNewPartnerChange('services', e.target.value)}
                    rows="4" 
                    placeholder="Service 1&#10;Service 2&#10;Service 3"
                    required 
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Website URL</label>
                    <input 
                      type="url" 
                      value={newPartnerData.website_url}
                      onChange={(e) => handleNewPartnerChange('website_url', e.target.value)}
                      placeholder="https://example.com" 
                    />
                  </div>
                  <div className="form-group">
                    <label>Partnership Since</label>
                    <input 
                      type="text" 
                      value={newPartnerData.partnership_since}
                      onChange={(e) => handleNewPartnerChange('partnership_since', e.target.value)}
                      placeholder="2015" 
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Email</label>
                    <input 
                      type="email" 
                      value={newPartnerData.email}
                      onChange={(e) => handleNewPartnerChange('email', e.target.value)}
                      placeholder="contact@partner.com" 
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input 
                      type="tel" 
                      value={newPartnerData.phone}
                      onChange={(e) => handleNewPartnerChange('phone', e.target.value)}
                      placeholder="+1 (555) 123-4567" 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Additional Contact Information</label>
                  <textarea 
                    value={newPartnerData.additional_info}
                    onChange={(e) => handleNewPartnerChange('additional_info', e.target.value)}
                    rows="3" 
                    placeholder="Additional contact details, address, working hours, etc."
                  />
                </div>

                <button type="submit" disabled={partnersLoading}>
                  {partnersLoading ? 'Adding...' : 'Add Partner'}
                </button>
              </form>
            </div>

            <div className="existing-items">
              <h3>Existing Partners ({partners.length})</h3>
              {partnersLoading && <div className="loading">Loading partners...</div>}
              {partners.length === 0 && !partnersLoading ? (
                <div className="empty-state">No partners yet</div>
              ) : (
                <div className="partners-list">
                  {partners.map(partner => {
                    const logoUrl = partner.logo_url ? getImageUrl(partner.logo_url) : null
                    const hasImageError = imageErrors[partner.id]
                    
                    return (
                      <div key={partner.id} className="partner-item">
                        <div className="partner-info">
                          <div className="partner-header">
                            {logoUrl && !hasImageError && (
                              <img 
                                src={logoUrl} 
                                alt={partner.name}
                                className="partner-logo-small"
                                onError={() => handleImageError(partner.id)}
                              />
                            )}
                            <div>
                              <h4>{partner.name}</h4>
                              {partner.partnership_since && (
                                <span className="partner-since">Since {partner.partnership_since}</span>
                              )}
                            </div>
                          </div>
                          <p className="partner-description">{partner.description}</p>
                          <div className="partner-contact-preview">
                            {partner.email && <span>Email: {partner.email}</span>}
                            {partner.phone && <span>Phone: {partner.phone}</span>}
                            {partner.website_url && <span>Website: {partner.website_url}</span>}
                          </div>
                          <div className="partner-meta">
                            <span>Order: {partner.order}</span>
                            <span>Services: {partner.services?.length || 0}</span>
                          </div>
                        </div>
                        <div className="partner-actions">
                          <button 
                            className="btn-delete"
                            onClick={() => deletePartner(partner.id)}
                            disabled={partnersLoading}
                          >
                            {partnersLoading ? 'Deleting...' : 'Delete'}
                          </button>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Partnership Benefits Tab */}
        {activeTab === 'partnership-benefits' && (
          <div className="benefits-editor">
            <div className="editor-section">
              <h3>Add New Partnership Benefit</h3>
              <form onSubmit={addPartnershipBenefit} className="editor-form">
                <div className="form-group">
                  <label>Title *</label>
                  <input type="text" name="title" required />
                </div>
                <div className="form-group">
                  <label>Description *</label>
                  <textarea name="description" rows="3" required />
                </div>
                <div className="form-group">
                  <label>Order</label>
                  <input type="number" name="order" defaultValue="0" />
                </div>
                <button type="submit" disabled={benefitsLoading}>
                  {benefitsLoading ? 'Adding...' : 'Add Benefit'}
                </button>
              </form>
            </div>

            <div className="existing-items">
              <h3>Existing Partnership Benefits ({partnershipBenefits.length})</h3>
              {benefitsLoading && <div className="loading">Loading benefits...</div>}
              {partnershipBenefits.length === 0 && !benefitsLoading ? (
                <div className="empty-state">No partnership benefits yet</div>
              ) : (
                <div className="benefits-list">
                  {partnershipBenefits.map(benefit => (
                    <div key={benefit.id} className="benefit-item">
                      <div className="benefit-info">
                        <h4>{benefit.title}</h4>
                        <p>{benefit.description}</p>
                        <div className="benefit-meta">
                          <span>Order: {benefit.order}</span>
                        </div>
                      </div>
                      <div className="benefit-actions">
                        <button 
                          className="btn-delete"
                          onClick={() => deletePartnershipBenefit(benefit.id)}
                          disabled={benefitsLoading}
                        >
                          {benefitsLoading ? 'Deleting...' : 'Delete'}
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

export default PartnersManager