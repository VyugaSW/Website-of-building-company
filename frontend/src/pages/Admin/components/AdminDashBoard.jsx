import React, { useState, useEffect } from 'react'
import { useLanguage } from '../../../context/LanguageContext'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import './AdminDashboard.css'
import { useAuth } from '../../../context/AuthContext'

const AdminDashboard = () => {
  const { t } = useLanguage()
  const [showActivitiesModal, setShowActivitiesModal] = useState(false)
  const [clearing, setClearing] = useState(false)
  const [users, setUsers] = useState([])
  const [currentUser, setCurrentUser] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    fetchUsers()
    fetchCurrentUser()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await apiService.admin.getUsers()
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
    }
  }

  const fetchCurrentUser = async () => {
    try {
      const response = await apiService.getCurrentUser()
      setCurrentUser(response.data)
    } catch (error) {
      console.error('Error fetching current user:', error)
    }
  }

  const getUsersRequiringPasswordChange = () => {
    return users.filter(user => {
      if (!user.password_changed_at) return true
      const changedDate = new Date(user.password_changed_at)
      const sixMonthsAgo = new Date()
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
      return changedDate < sixMonthsAgo
    })
  }

  const getPendingConfirmations = () => {
    return users.filter(user => !user.email_confirmed)
  }

  const passwordReminders = getUsersRequiringPasswordChange()
  const pendingConfirmations = getPendingConfirmations()

  const showSecurityNotifications = user.is_super_admin && 
    (passwordReminders.length > 0 || pendingConfirmations.length > 0)

  const { data: activities = [], loading: activitiesLoading, refetch: refetchActivities } = useApi(
    apiService.admin.getActivityLog,
    []
  )

  const { data: contactRequests = [], loading: contactsLoading } = useApi(
    apiService.admin.getContactRequests,
    []
  )

  const { data: news = [], loading: newsLoading } = useApi(
    apiService.admin.getNews,
    []
  )

  const totalActivities = activities.length || 0
  const recentActivities = activities.slice(0, 10)
  const pendingContacts = contactRequests.filter(req => req.status === 'new').length
  const publishedNews = news.filter(item => item.is_published).length
  const totalNews = news.length

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const handleClearAllActivities = async () => {
    if (!window.confirm('Are you sure you want to clear all activity logs? This action cannot be undone.')) {
      return
    }

    setClearing(true)
    try {
      await apiService.admin.clearActivityLog()
      refetchActivities()
      alert('All activities have been cleared successfully!')
    } catch (error) {
      console.error('Error clearing activities:', error)
      alert('Failed to clear activities. Please try again.')
    } finally {
      setClearing(false)
    }
  }

  const loading = activitiesLoading || contactsLoading || newsLoading

  if (loading) {
    return <div className="loading">Loading dashboard...</div>
  }

  return (
    <div className="admin-dashboard">
      <div className="dashboard-header">
        <h1>Admin Dashboard</h1>
        <p>Overview of your website activities and statistics</p>
      </div>

      {/* Security Notifications - Only for Super Admin */}
      {showSecurityNotifications && (
        <div className="security-notifications">
          <h3>Security Notifications</h3>
          
          {passwordReminders.length > 0 && (
            <div className="notification warning">
              <h4>?? Password Change Required</h4>
              <p>The following users have passwords older than 6 months:</p>
              <ul>
                {passwordReminders.map(user => (
                  <li key={user.id}>
                    <strong>{user.username}</strong> - Last changed: {user.password_changed_at ? new Date(user.password_changed_at).toLocaleDateString() : 'Never'}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {pendingConfirmations.length > 0 && (
            <div className="notification info">
              <h4>Pending Email Confirmations</h4>
              <p>The following users haven't confirmed their email:</p>
              <ul>
                {pendingConfirmations.map(user => (
                  <li key={user.id}>
                    <strong>{user.username}</strong> - {user.email}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* Personal password warning - for all users */}
      {currentUser?.requires_password_change && (
        <div className="notification urgent">
          <h4>Your Password Needs Attention</h4>
          <p>Your password hasn't been changed in over 6 months. Please change it immediately for security reasons.</p>
          <Link to="/admin/change-password" className="change-password-link">
            Change Password Now
          </Link>
        </div>
      )}

      {/* Statistics Cards */}
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-number">{totalActivities}</div>
          <div className="stat-label">Total Activities</div>
          <div className="stat-actions">
            <button 
              className="view-all-btn"
              onClick={() => setShowActivitiesModal(true)}
              disabled={totalActivities === 0}
            >
              View All Activities
            </button>
            {totalActivities > 0 && (
              <button 
                className="clear-btn"
                onClick={handleClearAllActivities}
                disabled={clearing}
              >
                {clearing ? 'Clearing...' : 'Clear All'}
              </button>
            )}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{pendingContacts}</div>
          <div className="stat-label">Pending Contact Requests</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{publishedNews}</div>
          <div className="stat-label">Published News</div>
        </div>

        <div className="stat-card">
          <div className="stat-number">{totalNews}</div>
          <div className="stat-label">Total News</div>
        </div>
      </div>

      {/* Recent Activities */}
      <div className="recent-activities">
        <div className="section-header">
          <h2>Recent Activities</h2>
          <div className="section-actions">
            <button 
              className="view-all-btn"
              onClick={() => setShowActivitiesModal(true)}
              disabled={totalActivities === 0}
            >
              View All
            </button>
            {totalActivities > 0 && (
              <button 
                className="clear-btn"
                onClick={handleClearAllActivities}
                disabled={clearing}
              >
                {clearing ? 'Clearing...' : 'Clear All'}
              </button>
            )}
          </div>
        </div>

        <div className="activities-list">
          {recentActivities.length === 0 ? (
            <div className="empty-state">No activities yet</div>
          ) : (
            recentActivities.map(activity => (
              <div key={activity.id} className="activity-item">
                <div className="activity-badge">
                  <span className={`action-badge ${activity.action.toLowerCase()}`}>
                     {activity.action}
                  </span>
                </div>
                <div className="activity-content">
                  <div className="activity-description">
                    {activity.description}
                  </div>
                  <div className="activity-meta">
                    <span className="activity-date">
                      {formatDate(activity.created_at)}
                    </span>
                    {activity.user_id && (
                      <span className="activity-user">
                        User ID: {activity.user_id}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Activities Modal */}
      {showActivitiesModal && (
        <div className="modal-overlay" onClick={() => setShowActivitiesModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>All Activities ({totalActivities})</h2>
              <div className="modal-actions">
                <button 
                  className="clear-btn"
                  onClick={handleClearAllActivities}
                  disabled={clearing || totalActivities === 0}
                >
                  {clearing ? 'Clearing...' : 'Clear All'}
                </button>
              </div>
            </div>

            <div className="modal-body">
              <div className="activities-info">
                <div className="activities-count">
                  Total activities: {totalActivities}
                </div>
                {totalActivities > 50 && (
                  <div className="activities-warning">
                    Showing {totalActivities} activities. Consider clearing older logs for better performance.
                  </div>
                )}
              </div>
              
              <div className="all-activities-list">
                {activities.length === 0 ? (
                  <div className="empty-state">No activities found</div>
                ) : (
                  activities.map(activity => (
                    <div key={activity.id} className="activity-item detailed">
                      <div className="activity-header">
                        <div className="activity-action">
                          <span className={`action-badge ${activity.action.toLowerCase()}`}>
                            {activity.action}
                          </span>
                        </div>
                        <div className="activity-date">
                          {formatDate(activity.created_at)}
                        </div>
                      </div>
                      <div className="activity-description">
                        {activity.description}
                      </div>
                      {activity.user_id && (
                        <div className="activity-user">
                          User ID: {activity.user_id}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="close-modal-btn"
                onClick={() => setShowActivitiesModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard