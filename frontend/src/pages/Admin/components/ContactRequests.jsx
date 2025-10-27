import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { apiService } from '../../../services/api'
import './ContactRequests.css'

const ContactRequests = () => {
  const { t } = useLanguage()
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('all') // 'all', 'new', 'read', 'replied'

  useEffect(() => {
    fetchContactRequests()
  }, [])

  const fetchContactRequests = async () => {
    try {
      const response = await apiService.admin.getContactRequests()
      setRequests(response.data)
    } catch (error) {
      console.error('Error fetching contact requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const deleteRequest = async (requestId) => {
    if (window.confirm('Are you sure you want to delete this contact request?')) {
      try {
        await apiService.admin.deleteContactRequest(requestId)
        fetchContactRequests()
      } catch (error) {
        console.error('Error deleting contact request:', error)
        alert('Error deleting contact request')
      }
    }
  }

  const updateRequestStatus = async (requestId, newStatus) => {
    try {
      const response = await apiService.admin.updateContactRequestStatus(requestId, { status: newStatus })
      
      setRequests(prev => prev.map(req => 
        req.id === requestId ? response.data : req
      ))
    } catch (error) {
      console.error('Error updating request status:', error)
      alert('Error updating request status')
    }
  }

  const markAsRead = async (requestId) => {
    await updateRequestStatus(requestId, 'read')
  }

  const markAsReplied = async (requestId) => {
    await updateRequestStatus(requestId, 'replied')
  }

  const getStatusColor = (status) => {
    const colors = {
      'new': 'var(--primary)',
      'read': 'var(--warning)',
      'replied': 'var(--success)'
    }
    return colors[status] || 'var(--text-secondary)'
  }

  // Фильтрация запросов по статусу
  const filteredRequests = requests.filter(request => {
    if (sortBy === 'all') return true
    return request.status === sortBy
  })

  if (loading) return <div className="loading">Loading contact requests...</div>

  return (
    <div className="contact-requests">
      <div className="manager-header">
        <h1>{t('admin.contacts')}</h1>
        <p>Manage contact form submissions</p>
        
        <div className="requests-stats">
          <div className="stat">
            <span className="stat-number">{requests.length}</span>
            <span className="stat-label">Total Requests</span>
          </div>
          <div className="stat">
            <span className="stat-number" style={{color: 'var(--primary)'}}>
              {requests.filter(req => req.status === 'new').length}
            </span>
            <span className="stat-label">New</span>
          </div>
          <div className="stat">
            <span className="stat-number" style={{color: 'var(--warning)'}}>
              {requests.filter(req => req.status === 'read').length}
            </span>
            <span className="stat-label">Read</span>
          </div>
          <div className="stat">
            <span className="stat-number" style={{color: 'var(--success)'}}>
              {requests.filter(req => req.status === 'replied').length}
            </span>
            <span className="stat-label">Replied</span>
          </div>
        </div>

        {/* Фильтр сортировки */}
        <div className="requests-filter">
          <label htmlFor="status-filter">Filter by status:</label>
          <select 
            id="status-filter"
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            className="filter-select"
          >
            <option value="all">All Requests</option>
            <option value="new">New</option>
            <option value="read">Read</option>
            <option value="replied">Replied</option>
          </select>
        </div>
      </div>

      {filteredRequests.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"></div>
          <h3>
            {sortBy === 'all' 
              ? 'No contact requests yet' 
              : `No ${sortBy} contact requests`
            }
          </h3>
          <p>
            {sortBy === 'all' 
              ? 'Contact form submissions will appear here' 
              : `No contact requests with "${sortBy}" status found`
            }
          </p>
        </div>
      ) : (
        <div className="requests-list">
          {filteredRequests.map(request => (
            <div 
              key={request.id} 
              className="request-card"
              style={{ borderLeftColor: getStatusColor(request.status) }}
            >
              <div className="request-header">
                <div className="request-info">
                  <h3>{request.name}</h3>
                  <span className="request-email">{request.email}</span>
                  {request.phone && (
                    <span className="request-phone">{request.phone}</span>
                  )}
                </div>
                <div className="request-actions">
                  <span 
                    className="status-badge"
                    style={{ backgroundColor: getStatusColor(request.status) }}
                  >
                    {request.status.toUpperCase()}
                  </span>
                  
                  {request.status === 'new' && (
                    <button 
                      className="btn-mark-read"
                      onClick={() => markAsRead(request.id)}
                    >
                      Mark as Read
                    </button>
                  )}
                  
                  {request.status !== 'replied' && (
                    <button 
                      className="btn-reply"
                      onClick={() => markAsReplied(request.id)}
                    >
                      Mark as Replied
                    </button>
                  )}
                  
                  <button 
                    className="btn-delete"
                    onClick={() => deleteRequest(request.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
              
              <div className="request-details">
                {request.subject && (
                  <div className="detail-item">
                    <strong>Subject:</strong> {request.subject}
                  </div>
                )}
                <div className="detail-item">
                  <strong>Message:</strong>
                  <p className="request-message">{request.message}</p>
                </div>
                <div className="request-meta">
                  <span className="request-date">
                    Received: {new Date(request.created_at).toLocaleString()}
                  </span>
                  {request.updated_at && request.updated_at !== request.created_at && (
                    <span className="request-updated">
                      Updated: {new Date(request.updated_at).toLocaleString()}
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ContactRequests