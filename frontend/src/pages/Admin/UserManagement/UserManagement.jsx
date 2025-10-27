import React, { useState, useEffect } from 'react'
import { useApi } from '../../../hooks/useApi'
import { apiService } from '../../../services/api'
import './UserManagement.css'

const UserManagement = () => {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newUserData, setNewUserData] = useState({
    username: '',
    email: ''
  })
  const [creating, setCreating] = useState(false)

  useEffect(() => {
    fetchUsers()
  }, [])

  const fetchUsers = async () => {
    try {
      const response = await apiService.admin.getUsers()
      setUsers(response.data)
    } catch (error) {
      console.error('Error fetching users:', error)
    } finally {
      setLoading(false)
    }
  }

  const createUser = async (e) => {
    e.preventDefault()
    setCreating(true)

    try {
      await apiService.admin.createUser(newUserData)
      setNewUserData({ username: '', email: '' })
      setShowCreateForm(false)
      fetchUsers()
      alert('User created successfully! Confirmation email sent.')
    } catch (error) {
      console.error('Error creating user:', error)
      alert(error.response?.data?.error || 'Failed to create user')
    } finally {
      setCreating(false)
    }
  }

  const resetPassword = async (userId) => {
    if (window.confirm('Are you sure you want to reset this user\'s password? A new password will be sent to their email.')) {
      try {
        await apiService.admin.resetUserPassword(userId)
        alert('Password reset successfully! New password sent to user\'s email.')
      } catch (error) {
        console.error('Error resetting password:', error)
        alert(error.response?.data?.error || 'Failed to reset password')
      }
    }
  }

  const deleteUser = async (userId, username) => {
    if (window.confirm(`Are you sure you want to delete user "${username}"? This action cannot be undone.`)) {
      try {
        await apiService.admin.deleteUser(userId)
        fetchUsers()
        alert('User deleted successfully!')
      } catch (error) {
        console.error('Error deleting user:', error)
        alert(error.response?.data?.error || 'Failed to delete user')
      }
    }
  }

  const getPasswordStatus = (user) => {
    if (!user.password_changed_at) return 'never-changed'
    const changedDate = new Date(user.password_changed_at)
    const sixMonthsAgo = new Date()
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6)
    return changedDate < sixMonthsAgo ? 'expired' : 'ok'
  }

  if (loading) return <div className="loading">Loading users...</div>

  return (
    <div className="user-management">
      <div className="manager-header">
        <h2>User Management</h2>
        <p>Manage admin users and their permissions</p>
      </div>

      <div className="user-actions">
        <button 
          className="btn-primary"
          onClick={() => setShowCreateForm(true)}
        >
          + Create New Admin
        </button>
      </div>

      {/* Create User Form */}
      {showCreateForm && (
        <div className="create-user-form">
          <h3>Create New Admin User</h3>
          <form onSubmit={createUser}>
            <div className="form-group">
              <label>Username *</label>
              <input
                type="text"
                value={newUserData.username}
                onChange={(e) => setNewUserData(prev => ({ ...prev, username: e.target.value }))}
                required
              />
            </div>
            <div className="form-group">
              <label>Email *</label>
              <input
                type="email"
                value={newUserData.email}
                onChange={(e) => setNewUserData(prev => ({ ...prev, email: e.target.value }))}
                required
              />
            </div>
            <div className="form-actions">
              <button type="button" onClick={() => setShowCreateForm(false)}>
                Cancel
              </button>
              <button type="submit" disabled={creating}>
                {creating ? 'Creating...' : 'Create User'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Users List */}
      <div className="users-list">
        <h3>Admin Users ({users.length})</h3>
        {users.length === 0 ? (
          <div className="empty-state">No admin users found</div>
        ) : (
          <div className="users-grid">
            {users.map(user => (
              <div key={user.id} className="user-card">
                <div className="user-info">
                  <div className="user-header">
                    <h4>{user.username}</h4>
                    {user.is_super_admin && (
                      <span className="super-admin-badge">Super Admin</span>
                    )}
                    {!user.email_confirmed && (
                      <span className="pending-badge">Pending Confirmation</span>
                    )}
                  </div>
                  
                  <div className="user-details">
                    <p><strong>Email:</strong> {user.email}</p>
                    <p><strong>Role:</strong> {user.role}</p>
                    <p><strong>Status:</strong> 
                      <span className={`status ${user.is_active ? 'active' : 'inactive'}`}>
                        {user.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </p>
                    {user.password_changed_at && (
                      <p><strong>Last Password Change:</strong> {new Date(user.password_changed_at).toLocaleDateString()}</p>
                    )}
                  </div>

                  <div className="password-status">
                    {getPasswordStatus(user) === 'never-changed' && (
                      <div className="status-warning">?? Password never changed</div>
                    )}
                    {getPasswordStatus(user) === 'expired' && (
                      <div className="status-warning">?? Password expired (older than 6 months)</div>
                    )}
                  </div>
                </div>

                <div className="user-actions">
                  {!user.is_super_admin && (
                    <>
                      <button
                        className="btn-secondary"
                        onClick={() => resetPassword(user.id)}
                      >
                        Reset Password
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => deleteUser(user.id, user.username)}
                      >
                        Delete
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default UserManagement