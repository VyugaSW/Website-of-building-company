import React, { useState, useEffect } from 'react'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import ImageUpload from '../../../components/common/ImageUpload/ImageUpload'
import { getImageUrl } from '../../../utils/ImageUtils'
import './ProjectsManager.css'

const ProjectsManager = () => {
  const [activeTab, setActiveTab] = useState('hero')
  const [newProjectData, setNewProjectData] = useState({
    title: '',
    description: '',
    image_url: '',
    year: '',
    area: '',
    status: 'Completed',
    project_url: '',
    order: 0
  })
  const [imageErrors, setImageErrors] = useState({})

  const { data: heroData, loading: heroLoading, refetch: refetchHero } = useApi(
    apiService.admin.getProjectsHero, 
    { title: '', description: '' },
    [activeTab]
  )

  const { data: projects = [], loading: projectsLoading, refetch: refetchProjects } = useApi(
    apiService.admin.getProjects,
    [],
    [activeTab]
  )

  const { data: stats = [], loading: statsLoading, refetch: refetchStats } = useApi(
    apiService.admin.getProjectStats,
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

      await apiService.admin.updateProjectsHero(data)
      refetchHero()
      alert('Projects hero section updated successfully!')
    } catch (err) {
      console.error('Failed to update projects hero:', err)
      alert('Failed to update projects hero section')
    }
  }

  const addProject = async (e) => {
    e.preventDefault()
    try {
      const data = {
        title: newProjectData.title,
        description: newProjectData.description,
        image_url: newProjectData.image_url,
        year: newProjectData.year,
        area: newProjectData.area,
        status: newProjectData.status,
        project_url: newProjectData.project_url,
        order: parseInt(newProjectData.order) || 0,
        is_active: true
      }

      await apiService.admin.createProject(data)
      setNewProjectData({
        title: '',
        description: '',
        image_url: '',
        year: '',
        area: '',
        status: 'Completed',
        project_url: '',
        order: 0
      })
      refetchProjects()
    } catch (err) {
      console.error('Failed to add project:', err)
      alert('Failed to add project')
    }
  }

  const addProjectStat = async (e) => {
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

      await apiService.admin.createProjectStat(data)
      e.target.reset()
      refetchStats()
    } catch (err) {
      console.error('Failed to add project stat:', err)
      alert('Failed to add project stat')
    }
  }

  const deleteProject = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await apiService.admin.deleteProject(id)
        refetchProjects()
      } catch (err) {
        console.error('Failed to delete project:', err)
        alert('Failed to delete project')
      }
    }
  }

  const deleteProjectStat = async (id) => {
    if (window.confirm('Are you sure you want to delete this stat?')) {
      try {
        await apiService.admin.deleteProjectStat(id)
        refetchStats()
      } catch (err) {
        console.error('Failed to delete project stat:', err)
        alert('Failed to delete project stat')
      }
    }
  }

  const handleNewProjectChange = (field, value) => {
    setNewProjectData(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleImageError = (projectId) => {
    setImageErrors(prev => ({
      ...prev,
      [projectId]: true
    }))
  }

  const getCurrentLoading = () => {
    if (activeTab === 'hero') return heroLoading
    if (activeTab === 'projects') return projectsLoading
    if (activeTab === 'stats') return statsLoading
    return false
  }

  const loading = getCurrentLoading()

  return (
    <div className="projects-manager">
      <div className="manager-header">
        <h2>Projects Management</h2>
        <p>Manage projects page content, projects, and statistics</p>
      </div>

      <div className="manager-tabs">
        <button 
          className={`tab-button ${activeTab === 'hero' ? 'active' : ''}`}
          onClick={() => setActiveTab('hero')}
        >
          Hero Section
        </button>
        <button 
          className={`tab-button ${activeTab === 'projects' ? 'active' : ''}`}
          onClick={() => setActiveTab('projects')}
        >
          Projects
        </button>
        <button 
          className={`tab-button ${activeTab === 'stats' ? 'active' : ''}`}
          onClick={() => setActiveTab('stats')}
        >
          Project Stats
        </button>
      </div>

      <div className="tab-content">
        {/* Hero Section Tab */}
        {activeTab === 'hero' && (
          <div className="hero-editor">
            <h3>Edit Projects Hero Section</h3>
            {heroLoading && <div className="loading">Loading hero content...</div>}
            <form onSubmit={updateHero} className="editor-form">
              <div className="form-group">
                <label>Title</label>
                <input 
                  type="text" 
                  name="title" 
                  defaultValue={heroData?.title || ''}
                  placeholder="Our Projects"
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <textarea 
                  name="description" 
                  rows="4"
                  defaultValue={heroData?.description || ''}
                  placeholder="Explore our portfolio of successfully completed construction projects..."
                />
              </div>
              <button type="submit" disabled={heroLoading}>
                {heroLoading ? 'Updating...' : 'Update Hero Section'}
              </button>
            </form>
          </div>
        )}

        {/* Projects Tab */}
        {activeTab === 'projects' && (
          <div className="projects-editor">
            <div className="editor-section">
              <h3>Add New Project</h3>
              <form onSubmit={addProject} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Title *</label>
                    <input 
                      type="text" 
                      value={newProjectData.title}
                      onChange={(e) => handleNewProjectChange('title', e.target.value)}
                      required 
                    />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input 
                      type="number" 
                      value={newProjectData.order}
                      onChange={(e) => handleNewProjectChange('order', e.target.value)}
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Description *</label>
                  <textarea 
                    value={newProjectData.description}
                    onChange={(e) => handleNewProjectChange('description', e.target.value)}
                    rows="3" 
                    required 
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Year</label>
                    <input 
                      type="text" 
                      value={newProjectData.year}
                      onChange={(e) => handleNewProjectChange('year', e.target.value)}
                      placeholder="2024" 
                    />
                  </div>
                  <div className="form-group">
                    <label>Area</label>
                    <input 
                      type="text" 
                      value={newProjectData.area}
                      onChange={(e) => handleNewProjectChange('area', e.target.value)}
                      placeholder="45,000 m?" 
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Status</label>
                    <select 
                      value={newProjectData.status}
                      onChange={(e) => handleNewProjectChange('status', e.target.value)}
                    >
                      <option value="Completed">Completed</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Planned">Planned</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Project URL</label>
                    <input 
                      type="url" 
                      value={newProjectData.project_url}
                      onChange={(e) => handleNewProjectChange('project_url', e.target.value)}
                      placeholder="https://..." 
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Project Image</label>
                  <ImageUpload
                    value={newProjectData.image_url}
                    onChange={(url) => handleNewProjectChange('image_url', url)}
                    fileType="image"
                    subfolder="projects"
                  />
                </div>

                <button type="submit" disabled={projectsLoading}>
                  {projectsLoading ? 'Adding...' : 'Add Project'}
                </button>
              </form>
            </div>

            <div className="existing-projects">
              <h3>Existing Projects ({projects.length})</h3>
              {projectsLoading && <div className="loading">Loading projects...</div>}
              {projects.length === 0 && !projectsLoading ? (
                <div className="empty-state">No projects yet</div>
              ) : (
                <div className="projects-list">
                  {projects.map(project => {
                    const imageUrl = project.image_url ? getImageUrl(project.image_url) : null
                    const hasImageError = imageErrors[project.id]
                    
                    return (
                      <div key={project.id} className="project-item">
                        <div className="project-info">
                          <h4>{project.title}</h4>
                          <p>{project.description}</p>
                          {imageUrl && !hasImageError && (
                            <div className="project-image-preview">
                              <img 
                                src={imageUrl} 
                                alt={project.title}
                                onError={() => handleImageError(project.id)}
                              />
                            </div>
                          )}
                          <div className="project-meta">
                            <span>Year: {project.year}</span>
                            <span>Area: {project.area}</span>
                            <span>Status: {project.status}</span>
                            <span>Order: {project.order}</span>
                            {project.project_url && (
                              <span>URL: {project.project_url}</span>
                            )}
                          </div>
                        </div>
                        <div className="project-actions">
                          <button 
                            className="btn-delete"
                            onClick={() => deleteProject(project.id)}
                            disabled={projectsLoading}
                          >
                            {projectsLoading ? 'Deleting...' : 'Delete'}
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

        {/* Stats Tab */}
        {activeTab === 'stats' && (
          <div className="stats-editor">
            <div className="editor-section">
              <h3>Add New Project Stat</h3>
              <form onSubmit={addProjectStat} className="editor-form">
                <div className="form-row">
                  <div className="form-group">
                    <label>Value *</label>
                    <input type="text" name="value" placeholder="50+" required />
                  </div>
                  <div className="form-group">
                    <label>Order</label>
                    <input type="number" name="order" defaultValue="0" />
                  </div>
                </div>
                <div className="form-group">
                  <label>Label *</label>
                  <input type="text" name="label" placeholder="Projects Completed" required />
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
              <h3>Existing Project Stats ({stats.length})</h3>
              {statsLoading && <div className="loading">Loading stats...</div>}
              {stats.length === 0 && !statsLoading ? (
                <div className="empty-state">No stats yet</div>
              ) : (
                <div className="stats-grid">
                  {stats.map(stat => (
                    <div key={stat.id} className="stat-item">
                      <div className="stat-info">
                        <h4>{stat.value}</h4>
                        <p>{stat.label}</p>
                        {stat.description && <small>{stat.description}</small>}
                      </div>
                      <div className="stat-actions">
                        <button 
                          className="btn-delete" 
                          onClick={() => deleteProjectStat(stat.id)}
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

export default ProjectsManager