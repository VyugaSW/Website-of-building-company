import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'
import './Investors.css'

const Investors = () => {
  const { t } = useLanguage()
  const { data: investorsData, loading, error, refetch } = useApi(apiService.getInvestorsContent, {
    hero: { title: '', description: '' },
    terms: { title: '', content: '' },
    financial_metrics: []
  })

  if (loading) return (
    <div className="investors">
      <div className="container">
        <div className="loading">Loading investors content...</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="investors">
      <div className="container">
        <div className="error">
          Error loading investors content. 
          <button onClick={refetch}>Try Again</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="investors">
      <div className="container">
        {/* Hero Section */}
        <div className="page-header">
          <h1>{investorsData.hero?.title || t('nav.investors')}</h1>
          {investorsData.hero?.description && (
            <p>{investorsData.hero.description}</p>
          )}
        </div>
        
        {/* Investment Terms Section */}
        <section className="terms-section">
          <h2>{investorsData.terms?.title || 'Investment Terms & Conditions'}</h2>
          <div className="terms-content">
            {investorsData.terms?.content ? (
              <div className="terms-text" dangerouslySetInnerHTML={{ 
                __html: investorsData.terms.content.replace(/\n/g, '<br>') 
              }} />
            ) : (
              <div className="empty-state">
                <p>Investment terms and conditions will be added here</p>
              </div>
            )}
          </div>
        </section>

        {/* Financial Performance Section */}
        <section className="financial-section">
          <h2>Financial Performance</h2>
          <div className="financial-highlights">
            {investorsData.financial_metrics && investorsData.financial_metrics.length > 0 ? (
              investorsData.financial_metrics.map(metric => (
                <div key={metric.id} className="financial-card">
                  <div className="financial-number">{metric.value}</div>
                  <div className="financial-label">{metric.label}</div>
                  {metric.description && (
                    <div className="financial-description">{metric.description}</div>
                  )}
                </div>
              ))
            ) : (
              <div className="empty-state">
                <p>Financial metrics will be added here</p>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  )
}

export default Investors