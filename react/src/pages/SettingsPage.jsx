import { useEffect, useState } from 'react'
import AppLayout from '../components/AppLayout.jsx'
import { backendBaseUrl } from '../config.js'
import { useAuth } from '../auth/AuthContext.jsx'

function SettingsPage() {
  const { user } = useAuth()
  const [userInfo, setUserInfo] = useState(user)
  const [isEditingEmail, setIsEditingEmail] = useState(false)
  const [isEditingPassword, setIsEditingPassword] = useState(false)
  const [newEmail, setNewEmail] = useState('')
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    const fetchUserInfo = async () => {
      if (!user?.id) return
      try {
        const res = await fetch(`${backendBaseUrl}/api/users/${user.id}`)
        if (!res.ok) return
        const data = await res.json()
        setUserInfo({
          id: data.id,
          username: data.username,
          email: data.email,
        })
      } catch {
        setUserInfo(user)
      }
    }
    fetchUserInfo()
  }, [user])

  const handleUpdateEmail = async () => {
    if (!user?.id || !newEmail.trim()) {
      setError('Please enter a valid email')
      return
    }
    setError('')
    setSuccess('')
    try {
      const res = await fetch(`${backendBaseUrl}/api/users/${user.id}/email`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newEmail.trim() }),
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to update email')
      }
      const data = await res.json()
      const updated = {
        id: data.id,
        username: data.username,
        email: data.email,
      }
      setUserInfo(updated)
      setIsEditingEmail(false)
      setNewEmail('')
      setSuccess('Email updated successfully')
    } catch (e) {
      setError(e.message || 'Failed to update email')
    }
  }

  const handleUpdatePassword = async () => {
    if (!user?.id || !oldPassword || !newPassword || !confirmPassword) {
      setError('Please fill in all password fields')
      return
    }
    if (newPassword !== confirmPassword) {
      setError('New passwords do not match')
      return
    }
    setError('')
    setSuccess('')
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/users/${user.id}/password`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            oldPassword,
            newPassword,
          }),
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to update password')
      }
      setIsEditingPassword(false)
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setSuccess('Password updated successfully')
    } catch (e) {
      setError(e.message || 'Failed to update password')
    }
  }

  return (
    <AppLayout title="Settings">
      <div
        style={{
          maxWidth: 640,
          margin: '0 auto',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            padding: '24px 0 8px',
          }}
        >
          <div
            style={{
              width: 72,
              height: 72,
              borderRadius: '50%',
              backgroundColor: '#2563eb',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
              fontSize: 32,
              fontWeight: 600,
            }}
          >
            {userInfo?.username?.charAt(0).toUpperCase() || 'U'}
          </div>
          <div
            style={{
              marginTop: 12,
              fontSize: 18,
              fontWeight: 600,
              color: '#111827',
            }}
          >
            {userInfo?.username || 'User'}
          </div>
          <div
            style={{
              marginTop: 4,
              fontSize: 14,
              color: '#6b7280',
            }}
          >
            {userInfo?.email || 'No email set'}
          </div>
        </div>

        {(error || success) && (
          <div style={{ marginTop: 4 }}>
            {error && (
              <div style={{ fontSize: 13, color: '#b91c1c', marginBottom: 4 }}>
                {error}
              </div>
            )}
            {success && (
              <div style={{ fontSize: 13, color: '#15803d' }}>{success}</div>
            )}
          </div>
        )}

        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 12,
            padding: 16,
            boxShadow:
              '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#111827',
              marginBottom: 12,
            }}
          >
            Account
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            <div>
              <div
                style={{
                  fontSize: 13,
                  color: '#6b7280',
                  marginBottom: 4,
                }}
              >
                Username
              </div>
              <div style={{ fontSize: 14, color: '#111827' }}>
                {userInfo?.username || 'N/A'}
              </div>
            </div>
            <div>
              <div
                style={{
                  fontSize: 13,
                  color: '#6b7280',
                  marginBottom: 4,
                }}
              >
                Email
              </div>
              {isEditingEmail ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <input
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    placeholder="Enter new email"
                    type="email"
                    style={{
                      height: 36,
                      borderRadius: 8,
                      border: '1px solid #e5e7eb',
                      padding: '0 10px',
                      fontSize: 14,
                    }}
                  />
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setIsEditingEmail(false)
                        setNewEmail('')
                      }}
                      className="button-link"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleUpdateEmail}
                      style={{
                        height: 32,
                        padding: '0 14px',
                        borderRadius: 6,
                        border: 'none',
                        backgroundColor: '#2563eb',
                        color: '#ffffff',
                        fontSize: 13,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Save
                    </button>
                  </div>
                </div>
              ) : (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ fontSize: 14, color: '#111827' }}>
                    {userInfo?.email || 'Not set'}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingEmail(true)
                      setNewEmail(userInfo?.email || '')
                    }}
                    className="button-link"
                  >
                    Edit
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        <div
          style={{
            backgroundColor: '#ffffff',
            borderRadius: 12,
            padding: 16,
            boxShadow:
              '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#111827',
              marginBottom: 12,
            }}
          >
            Security
          </div>
          {isEditingPassword ? (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              <input
                type="password"
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="Current password"
                style={{
                  height: 36,
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  padding: '0 10px',
                  fontSize: 14,
                }}
              />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password"
                style={{
                  height: 36,
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  padding: '0 10px',
                  fontSize: 14,
                }}
              />
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                style={{
                  height: 36,
                  borderRadius: 8,
                  border: '1px solid #e5e7eb',
                  padding: '0 10px',
                  fontSize: 14,
                }}
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: 8,
                  marginTop: 4,
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setIsEditingPassword(false)
                    setOldPassword('')
                    setNewPassword('')
                    setConfirmPassword('')
                  }}
                  className="button-link"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleUpdatePassword}
                  style={{
                    height: 32,
                    padding: '0 14px',
                    borderRadius: 6,
                    border: 'none',
                    backgroundColor: '#2563eb',
                    color: '#ffffff',
                    fontSize: 13,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Update
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingPassword(true)}
              style={{
                height: 36,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                backgroundColor: '#f9fafb',
                fontSize: 14,
                color: '#111827',
                padding: '0 12px',
                cursor: 'pointer',
                textAlign: 'left',
              }}
            >
              Change password
            </button>
          )}
        </div>
      </div>
    </AppLayout>
  )
}

export default SettingsPage


