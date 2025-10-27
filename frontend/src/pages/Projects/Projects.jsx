import React from 'react'
import { useLanguage } from '../../context/LanguageContext'
import { useApi } from '../../hooks/useApi'
import { apiService } from '../../services/api'
import { getImageUrl } from '../../utils/ImageUtils'
import './Projects.css'

const Projects = () => {
  const { t } = useLanguage()
  const { data: projectsData, loading, error, refetch } = useApi(apiService.getProjects, {
    hero: { title: '', description: '' },
    projects: [],
    stats: []
  })

  if (loading) return (
    <div className="projects">
      <div className="container">
        <div className="loading">Loading projects...</div>
      </div>
    </div>
  )

  if (error) return (
    <div className="projects">
      <div className="container">
        <div className="error">
          Error loading projects. 
          <button onClick={refetch}>Try Again</button>
        </div>
      </div>
    </div>
  )

  const handleLearnMore = (projectUrl) => {
    if (projectUrl) {
      window.open(projectUrl, '_blank', 'noopener,noreferrer')
    }
  }

  return (
    <div className="projects">
      <div className="container">
        {/* Hero Section */}
        <div className="page-header">
          <h1>{projectsData.hero?.title || t('nav.projects')}</h1>
          {projectsData.hero?.description && (
            <p>{projectsData.hero.description}</p>
          )}
        </div>

        <div className="projects-grid">
          {projectsData.projects && projectsData.projects.length > 0 ? (
            projectsData.projects.map(project => {
              const imageUrl = project.image_url ? getImageUrl(project.image_url) : null
              
              return (
                <div key={project.id} className="project-card">
                  <div className="project-image">
                    {imageUrl ? (
                      <img src={imageUrl} alt={project.title} />
                    ) : (
                      <div className="project-image-placeholder">
                        No Image
                      </div>
                    )}
                    <div className="project-status">{project.status}</div>
                  </div>
                  
                  <div className="project-content">
                    <h3>{project.title}</h3>
                    <p>{project.description}</p>
                    
                    <div className="project-details">
                      <div className="detail-item">
                        <span className="detail-label">Year:</span>
                        <span className="detail-value">{project.year}</span>
                      </div>
                      <div className="detail-item">
                        <span className="detail-label">Area:</span>
                        <span className="detail-value">{project.area}</span>
                      </div>
                    </div>
                    
                    <button 
                      className="project-btn"
                      onClick={() => handleLearnMore(project.project_url)}
                      disabled={!project.project_url}
                    >
                      {t('common.learnMore')}
                    </button>
                  </div>
                </div>
              )
            })
          ) : (
            <div className="empty-state">
              <h3>No projects available</h3>
              <p>Projects will appear here once added in the admin panel.</p>
            </div>
          )}
        </div>

        {/* Project Statistics */}
        {projectsData.stats && projectsData.stats.length > 0 && (
          <div className="projects-stats">
            {projectsData.stats.map(stat => (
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

export default Projects