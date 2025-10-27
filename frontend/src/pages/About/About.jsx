import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'
import { getImageUrl } from '../../utils/ImageUtils'
import './About.css'

const About = () => {
  const { t } = useLanguage()
  const { data: aboutData, loading, error, refetch } = useApi(apiService.getAboutContent, {
    hero: { title: '', description: '' },
    content_blocks: [],
    stats: []
  })

  if (loading) return (
    <div className="about">
      <div className="container">
        <div className="loading">Loading about content...</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="about">
      <div className="container">
        <div className="error">
          Error loading about content. 
          <button onClick={refetch}>Try Again</button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="about">
      <div className="container">
        {/* Hero Section */}
        <div className="about-hero">
          <h1>{aboutData.hero?.title || t('nav.about')}</h1>
          {aboutData.hero?.description && (
            <p>{aboutData.hero.description}</p>
          )}
        </div>

        {/* Content Blocks Grid */}
        <div className="about-content-section">
          {aboutData.content_blocks && aboutData.content_blocks.length > 0 ? (
            <div className="about-grid">
              {aboutData.content_blocks.map((block) => {
                const imageUrl = block.image_url ? getImageUrl(block.image_url) : null
                
                return (
                  <div key={block.id} className="about-card">
                    {imageUrl && (
                      <div className="about-image">
                        <img src={imageUrl} alt={block.title} />
                      </div>
                    )}
                    <div className="about-content">
                      <h3>{block.title}</h3>
                      <p>{block.content}</p>
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div className="empty-state">
              <h3>No content available</h3>
              <p>Content blocks will appear here once added in the admin panel.</p>
            </div>
          )}
        </div>

        {/* Company Stats */}
        {aboutData.stats && aboutData.stats.length > 0 && (
          <div className="about-stats">
            {aboutData.stats.map(stat => (
              <div key={stat.id} className="stat-card">
                <div className="stat-number">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
                {stat.description && (
                  <div className="stat-description">{stat.description}</div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default About