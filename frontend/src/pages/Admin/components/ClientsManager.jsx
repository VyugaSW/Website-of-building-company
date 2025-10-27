import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import './ClientsManager.css'

const ClientsManager = () => {
  const { t } = useLanguage()
  const [activeTab, setActiveTab] = useState('hero')

  // Hero Section
  const { data: heroData, loading: heroLoading, refetch: refetchHero } = useApi(
    apiService.admin.getClientsHero, 
    { title: '', description: '' },
    [activeTab]
  )

  // Process Section
  const { data: processSectionData, loading: processSectionLoading, refetch: refetchProcessSection } = useApi(
    apiService.admin.getProcessSection,
    { title: '', description: '' },
    [activeTab]
  )

  // FAQ Section
  const { data: faqSectionData, loading: faqSectionLoading, refetch: refetchFAQSection } = useApi(
    apiService.admin.getFAQSection,
    { title: '', description: '' },
    [activeTab]
  )

  // Process Steps
  const { data: processSteps = [], loading: processStepsLoading, refetch: refetchProcessSteps } = useApi(
    apiService.admin.getProcessSteps,
    [],
    [activeTab]
  )

  // FAQs
  const { data: faqs = [], loading: faqsLoading, refetch: refetchFAQs } = useApi(
    apiService.admin.getFAQs,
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

      await apiService.admin.updateClientsHero(data)
      refetchHero()
      alert('Clients hero section updated successfully!')
    } catch (err) {
      console.error('Failed to update clients hero:', err)
      alert('Failed to update clients hero section')
    }
  }

  const updateProcessSection = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        description: formData.get('description')
      }

      await apiService.admin.updateProcessSection(data)
      refetchProcessSection()
      alert('Process section updated successfully!')
    } catch (err) {
      console.error('Failed to update process section:', err)
      alert('Failed to update process section')
    }
  }

  const updateFAQSection = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        title: formData.get('title'),
        description: formData.get('description')
      }

      await apiService.admin.updateFAQSection(data)
      refetchFAQSection()
      alert('FAQ section updated successfully!')
    } catch (err) {
      console.error('Failed to update FAQ section:', err)
      alert('Failed to update FAQ section')
    }
  }

  const addProcessStep = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        step_number: parseInt(formData.get('step_number')) || 1,
        title: formData.get('title'),
        description: formData.get('description'),
        order: parseInt(formData.get('order')) || 0,
        is_active: true
      }

      await apiService.admin.createProcessStep(data)
      e.target.reset()
      refetchProcessSteps()
    } catch (err) {
      console.error('Failed to add process step:', err)
      alert('Failed to add process step')
    }
  }

  const addFAQ = async (e) => {
    e.preventDefault()
    try {
      const formData = new FormData(e.target)
      const data = {
        question: formData.get('question'),
        answer: formData.get('answer'),
        order: parseInt(formData.get('order')) || 0,
        is_active: true
      }

      await apiService.admin.createFAQ(data)
      e.target.reset()
      refetchFAQs()
    } catch (err) {
      console.error('Failed to add FAQ:', err)
      alert('Failed to add FAQ')
    }
  }

  const deleteProcessStep = async (id) => {
    if (window.confirm('Are you sure you want to delete this process step?')) {
      try {
        await apiService.admin.deleteProcessStep(id)
        refetchProcessSteps()
      } catch (err) {
        console.error('Failed to delete process step:', err)
        alert('Failed to delete process step')
      }
    }
  }

  const deleteFAQ = async (id) => {
    if (window.confirm('Are you sure you want to delete this FAQ?')) {
      try {
        await apiService.admin.deleteFAQ(id)
        refetchFAQs()
      } catch (err) {
        console.error('Failed to delete FAQ:', err)
        alert('Failed to delete FAQ')
      }
    }
  }

  const getCurrentLoading = () => {
    if (activeTab === 'hero') return heroLoading
    if (activeTab === 'process') return processSectionLoading || processStepsLoading
    if (activeTab === 'faq') return faqSectionLoading || faqsLoading
    return false
  }

  const loading = getCurrentLoading()

  return (
    <div className="client-manager">
      <div className="manager-header">
        <h2>Clients Page Management</h2>
        <p>Manage clients page content, process steps, and FAQs</p>
      </div>

      <div className="manager-tabs">
        <button 
          className={`tab-button ${activeTab === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveTab('hero')}
        >
          Hero Section
        </button>
        <button 
          className={`tab-button ${activeTab === 'process' ? 'active' : ''}`}
          onClick={() => setActiveTab('process')}
        >
          Process Section
        </button>
        <button 
          className={`tab-button ${activeTab === 'faq' ? 'active' : ''}`}
          onClick={() => setActiveTab('faq')}
        >
          FAQ Section
        </button>
      </div>

      <div className="tab-content">
        {/* Hero Section Tab */}
        {activeTab === 'hero' && (
          <div className="hero-editor">
            <h3>Edit Clients Hero Section</h3>
            {heroLoading && <div className="loading">Loading hero content...</div>}
            <form onSubmit={updateHero} className="editor-form">
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  name="title" 
                  defaultValue={heroData?.title || ''}
                  placeholder="Our Clients"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description" 
                  rows="4"
                  defaultValue={heroData?.description || ''}
                  placeholder="Comprehensive services for our valued clients..."
                />
              </div>
              <button type="submit" disabled={heroLoading}>
                {heroLoading ? 'Updating...' : 'Update Hero Section'}
              </button>
            </form>
          </div>
        )}

        {/* Process Section Tab */}
        {activeTab === 'process' && (
          <div className="process-editor">
            <div className="editor-section">
              <h3>Edit Process Section Header</h3>
              {processSectionLoading && <div className="loading">Loading process section...</div>}
              <form onSubmit={updateProcessSection} className="editor-form">
                <div className="form-group">
                  <label>Section Title</label>
                  <input 
                    type="text" 
                    name="title" 
                    defaultValue={processSectionData?.title || ''}
                    placeholder="Our Process"
                  />
                </div>
                <div className="form-group">
                  <label>Section Description</label>
                  <textarea 
                    name="description" 
                    rows="3"
                    defaultValue={processSectionData?.description || ''}
                    placeholder="Learn about our step-by-step process..."
                  />
                </div>
                <button type="submit" disabled={processSectionLoading}>
                  {processSectionLoading ? 'Updating...' : 'Update Process Section'}
                </button>
              </form>
            </div>

            <div className="editor-section">
              <h3>Add New Process Step</h3>
              <form onSubmit={addProcessStep} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Step Number *</label>
                    <input 
                      type="number" 
                      name="step_number" 
                      min="1" 
                      max="20" 
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input type="number" name="order" defaultValue="0" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Title *</label>
                  <input type="text" name="title" required />
                </div>
                <div className="form-group">
                  <label>Description *</label>
                  <textarea name="description" rows="3" required />
                </div>
                <button type="submit" disabled={processStepsLoading}>
                  {processStepsLoading ? 'Adding...' : 'Add Process Step'}
                </button>
              </form>
            </div>

            <div className="existing-items">
              <h3>Existing Process Steps ({processSteps.length})</h3>
              {processStepsLoading && <div className="loading">Loading process steps...</div>}
              {processSteps.length === 0 && !processStepsLoading ? (
                <div className="empty-state">No process steps yet</div>
              ) : (
                <div className="process-steps-list">
                  {processSteps.map(step => (
                    <div key={step.id} className="process-step-item">
                      <div className="step-info">
                        <div className="step-header">
                          <span className="step-number">Step {step.step_number}</span>
                          <h4>{step.title}</h4>
                        </div>
                        <p>{step.description}</p>
                        <div className="step-meta">
                          <span>Order: {step.order}</span>
                        </div>
                      </div>
                      <div className="step-actions">
                        <button 
                          className="btn-delete"
                          onClick={() => deleteProcessStep(step.id)}
                          disabled={processStepsLoading}
                        >
                          {processStepsLoading ? 'Deleting...' : 'Delete'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* FAQ Section Tab */}
        {activeTab === 'faq' && (
          <div className="faq-editor">
            <div className="editor-section">
              <h3>Edit FAQ Section Header</h3>
              {faqSectionLoading && <div className="loading">Loading FAQ section...</div>}
              <form onSubmit={updateFAQSection} className="editor-form">
                <div className="form-group">
                  <label>Section Title</label>
                  <input 
                    type="text" 
                    name="title" 
                    defaultValue={faqSectionData?.title || ''}
                    placeholder="Frequently Asked Questions"
                  />
                </div>
                <div className="form-group">
                  <label>Section Description</label>
                  <textarea 
                    name="description" 
                    rows="3"
                    defaultValue={faqSectionData?.description || ''}
                    placeholder="Find answers to common questions..."
                  />
                </div>
                <button type="submit" disabled={faqSectionLoading}>
                  {faqSectionLoading ? 'Updating...' : 'Update FAQ Section'}
                </button>
              </form>
            </div>

            <div className="editor-section">
              <h3>Add New FAQ</h3>
              <form onSubmit={addFAQ} className="editor-form">
                <div className="form-group">
                  <label>Question *</label>
                  <input type="text" name="question" required />
                </div>
                <div className="form-group">
                  <label>Answer *</label>
                  <textarea name="answer" rows="4" required />
                </div>
                <div className="form-group">
                  <label>Order</label>
                  <input type="number" name="order" defaultValue="0" />
                </div>
                <button type="submit" disabled={faqsLoading}>
                  {faqsLoading ? 'Adding...' : 'Add FAQ'}
                </button>
              </form>
            </div>

            <div className="existing-items">
              <h3>Existing FAQs ({faqs.length})</h3>
              {faqsLoading && <div className="loading">Loading FAQs...</div>}
              {faqs.length === 0 && !faqsLoading ? (
                <div className="empty-state">No FAQs yet</div>
              ) : (
                <div className="faqs-list">
                  {faqs.map(faq => (
                    <div key={faq.id} className="faq-item">
                      <div className="faq-info">
                        <h4>Q: {faq.question}</h4>
                        <p>A: {faq.answer}</p>
                        <div className="faq-meta">
                          <span>Order: {faq.order}</span>
                        </div>
                      </div>
                      <div className="faq-actions">
                        <button 
                          className="btn-delete"
                          onClick={() => deleteFAQ(faq.id)}
                          disabled={faqsLoading}
                        >
                          {faqsLoading ? 'Deleting...' : 'Delete'}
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

export default ClientsManager