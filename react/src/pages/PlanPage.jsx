import { useCallback, useEffect, useState } from 'react'
import AppLayout from '../components/AppLayout.jsx'
import { backendBaseUrl } from '../config.js'
import { useAuth } from '../auth/AuthContext.jsx'
import { Link } from 'react-router-dom'

function PlanPage() {
  const { user } = useAuth()
  const [reminders, setReminders] = useState([])
  const [upcoming, setUpcoming] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState(0)
  const [time, setTime] = useState(() => {
    const now = new Date()
    now.setMinutes(now.getMinutes() + 5)
    const yyyy = now.getFullYear()
    const mm = String(now.getMonth() + 1).padStart(2, '0')
    const dd = String(now.getDate()).padStart(2, '0')
    const hh = String(now.getHours()).padStart(2, '0')
    const m = String(now.getMinutes()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}T${hh}:${m}`
  })

  const [todos, setTodos] = useState([])
  const [showTodoSelector, setShowTodoSelector] = useState(false)
  const [loadingTodos, setLoadingTodos] = useState(false)

  const fetchReminders = useCallback(async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      setError('')
      const [allRes, upcomingRes] = await Promise.all([
        fetch(`${backendBaseUrl}/api/reminders/user/${user.id}`),
        fetch(`${backendBaseUrl}/api/reminders/user/${user.id}/upcoming`),
      ])
      if (!allRes.ok) {
        const text = await allRes.text()
        throw new Error(text || 'Failed to load reminders')
      }
      if (!upcomingRes.ok) {
        const text = await upcomingRes.text()
        throw new Error(text || 'Failed to load upcoming reminders')
      }
      const allData = await allRes.json()
      const upcomingData = await upcomingRes.json()
      setReminders(allData)
      setUpcoming(upcomingData)
    } catch (e) {
      setError(e.message || 'Failed to load reminders')
    } finally {
      setLoading(false)
    }
  }, [user])

  const fetchTodos = useCallback(async () => {
    if (!user?.id) return
    try {
      setLoadingTodos(true)
      const res = await fetch(`${backendBaseUrl}/api/todos/all/user/${user.id}`)
      if (!res.ok) {
        throw new Error('Failed to load todos')
      }
      const data = await res.json()
      const activeTodos = data.filter((todo) => !todo.isCompleted)
      setTodos(activeTodos)
    } catch (e) {
      setError(e.message || 'Failed to load todos')
    } finally {
      setLoadingTodos(false)
    }
  }, [user])

  useEffect(() => {
    fetchReminders()
  }, [fetchReminders])

  const handleCreateFromTodo = (todo) => {
    setTitle(todo.title)
    setDescription(todo.description || '')
    setPriority(todo.priority || 0)
    if (todo.dueDate) {
      const dt = new Date(todo.dueDate)
      const yyyy = dt.getFullYear()
      const mm = String(dt.getMonth() + 1).padStart(2, '0')
      const dd = String(dt.getDate()).padStart(2, '0')
      const hh = String(dt.getHours()).padStart(2, '0')
      const m = String(dt.getMinutes()).padStart(2, '0')
      setTime(`${yyyy}-${mm}-${dd}T${hh}:${m}`)
    }
    setShowTodoSelector(false)
  }

  const formatDateTime = (dateStr) => {
    try {
      const d = new Date(dateStr)
      const month = d.getMonth() + 1
      const day = d.getDate()
      const hh = String(d.getHours()).padStart(2, '0')
      const mm = String(d.getMinutes()).padStart(2, '0')
      return `${month}/${day} ${hh}:${mm}`
    } catch {
      return dateStr
    }
  }

  const getPriorityLabel = (priority) => {
    if (priority === 3) return 'High'
    if (priority === 2) return 'Medium'
    if (priority === 1) return 'Low'
    return 'Normal'
  }

  const getPriorityColor = (priority) => {
    if (priority === 3) return '#dc2626'
    if (priority === 2) return '#f59e0b'
    if (priority === 1) return '#6b7280'
    return '#9ca3af'
  }

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!user?.id || !title.trim()) {
      setError('Please enter a reminder title')
      return
    }
    setError('')
    try {
      const dt = new Date(time)
      if (Number.isNaN(dt.getTime())) {
        setError('Please select a valid date and time')
        return
      }
      const yyyy = dt.getFullYear()
      const mm = String(dt.getMonth() + 1).padStart(2, '0')
      const dd = String(dt.getDate()).padStart(2, '0')
      const hh = String(dt.getHours()).padStart(2, '0')
      const m = String(dt.getMinutes()).padStart(2, '0')
      const reminderTime = `${yyyy}-${mm}-${dd} ${hh}:${m}`

      const res = await fetch(`${backendBaseUrl}/api/reminders/user/${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          reminderTime,
          priority,
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to create reminder')
      }
      setTitle('')
      setDescription('')
      setPriority(0)
      fetchReminders()
    } catch (e) {
      setError(e.message || 'Failed to create reminder')
    }
  }

  const handleToggleComplete = async (reminder) => {
    if (!user?.id) return
    setError('')
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/reminders/${reminder.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            isCompleted: !reminder.isCompleted,
          }),
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to update reminder')
      }
      fetchReminders()
    } catch (e) {
      setError(e.message || 'Failed to update reminder')
    }
  }

  const handleDelete = async (reminderId) => {
    if (!user?.id) return
    if (!window.confirm('Delete this reminder?')) return
    setError('')
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/reminders/${reminderId}/user/${user.id}`,
        { method: 'DELETE' },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to delete reminder')
      }
      fetchReminders()
    } catch (e) {
      setError(e.message || 'Failed to delete reminder')
    }
  }

  const activeReminders = reminders.filter((r) => !r.isCompleted)
  const completedReminders = reminders.filter((r) => r.isCompleted)

  return (
    <AppLayout title="Plan">
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ fontSize: 14, color: '#6b7280' }}>
            Manage reminders for your tasks.
          </div>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <button
              type="button"
              onClick={() => {
                fetchTodos()
                setShowTodoSelector(true)
              }}
              style={{
                height: 36,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                padding: '0 16px',
                backgroundColor: '#ffffff',
                color: '#111827',
                fontSize: 14,
                fontWeight: 500,
                cursor: 'pointer',
              }}
            >
              Create from Todo
            </button>
            <Link to="/settings" className="button-link">
              Daily notification settings →
            </Link>
          </div>
        </div>

        <form
          onSubmit={handleCreate}
          style={{
            display: 'flex',
            gap: 16,
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            backgroundColor: '#ffffff',
            borderRadius: 12,
            padding: 16,
            boxShadow:
              '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
          }}
        >
          <div style={{ flex: 1, minWidth: 200 }}>
            <div
              style={{ fontSize: 13, color: '#4b5563', marginBottom: 4 }}
            >
              Title
            </div>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Reminder title"
              style={{
                width: '100%',
                height: 36,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                padding: '0 10px',
                fontSize: 14,
              }}
            />
          </div>
          <div style={{ flex: 1, minWidth: 220 }}>
            <div
              style={{ fontSize: 13, color: '#4b5563', marginBottom: 4 }}
            >
              Description
            </div>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional description"
              style={{
                width: '100%',
                height: 36,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                padding: '0 10px',
                fontSize: 14,
              }}
            />
          </div>
          <div style={{ minWidth: 220 }}>
            <div
              style={{ fontSize: 13, color: '#4b5563', marginBottom: 4 }}
            >
              Date & time
            </div>
            <input
              type="datetime-local"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              style={{
                height: 36,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                padding: '0 10px',
                fontSize: 14,
              }}
            />
          </div>
          <div style={{ minWidth: 140 }}>
            <div
              style={{ fontSize: 13, color: '#4b5563', marginBottom: 4 }}
            >
              Priority
            </div>
            <select
              value={priority}
              onChange={(e) => setPriority(Number(e.target.value))}
              style={{
                width: '100%',
                height: 36,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                padding: '0 10px',
                fontSize: 14,
                backgroundColor: '#fff',
              }}
            >
              <option value={0}>Normal</option>
              <option value={1}>Low</option>
              <option value={2}>Medium</option>
              <option value={3}>High</option>
            </select>
          </div>
          <button
            type="submit"
            style={{
              height: 36,
              borderRadius: 8,
              border: 'none',
              padding: '0 16px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              fontSize: 14,
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Add reminder
          </button>
        </form>

        {error && (
          <div style={{ fontSize: 13, color: '#b91c1c' }}>{error}</div>
        )}

        {showTodoSelector && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(0, 0, 0, 0.5)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
            }}
            onClick={() => setShowTodoSelector(false)}
          >
            <div
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 12,
                padding: 24,
                maxWidth: 600,
                width: '90%',
                maxHeight: '80vh',
                overflow: 'auto',
                boxShadow:
                  '0 10px 25px rgba(0, 0, 0, 0.15), 0 4px 10px rgba(0, 0, 0, 0.1)',
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 20,
                }}
              >
                <h2
                  style={{
                    fontSize: 20,
                    fontWeight: 600,
                    color: '#111827',
                    margin: 0,
                  }}
                >
                  Select Todo
                </h2>
                <button
                  type="button"
                  onClick={() => setShowTodoSelector(false)}
                  style={{
                    border: 'none',
                    background: 'none',
                    fontSize: 24,
                    color: '#6b7280',
                    cursor: 'pointer',
                    padding: 0,
                    width: 32,
                    height: 32,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  ×
                </button>
              </div>
              {loadingTodos ? (
                <div style={{ fontSize: 14, color: '#6b7280', textAlign: 'center' }}>
                  Loading todos...
                </div>
              ) : todos.length === 0 ? (
                <div style={{ fontSize: 14, color: '#6b7280', textAlign: 'center' }}>
                  No active todos available
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {todos.map((todo) => (
                    <button
                      key={todo.id}
                      type="button"
                      onClick={() => handleCreateFromTodo(todo)}
                      style={{
                        width: '100%',
                        textAlign: 'left',
                        padding: 16,
                        borderRadius: 8,
                        border: '1px solid #e5e7eb',
                        backgroundColor: '#ffffff',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.backgroundColor = '#f9fafb'
                        e.currentTarget.style.borderColor = '#d1d5db'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.backgroundColor = '#ffffff'
                        e.currentTarget.style.borderColor = '#e5e7eb'
                      }}
                    >
                      <div
                        style={{
                          fontSize: 15,
                          fontWeight: 500,
                          color: '#111827',
                          marginBottom: 4,
                        }}
                      >
                        {todo.title}
                      </div>
                      {todo.description && (
                        <div
                          style={{
                            fontSize: 13,
                            color: '#6b7280',
                            marginBottom: 4,
                          }}
                        >
                          {todo.description}
                        </div>
                      )}
                      {todo.dueDate && (
                        <div
                          style={{
                            fontSize: 12,
                            color: '#9ca3af',
                          }}
                        >
                          Due: {new Date(todo.dueDate).toLocaleString()}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {loading ? (
          <div style={{ fontSize: 14, color: '#6b7280' }}>Loading...</div>
        ) : (
          <div
            style={{
              display: 'flex',
              gap: 24,
              alignItems: 'flex-start',
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                flex: 1,
                minWidth: 260,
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
                  marginBottom: 8,
                }}
              >
                Upcoming (24h)
              </div>
              {upcoming.length === 0 ? (
                <div style={{ fontSize: 13, color: '#6b7280' }}>
                  No upcoming reminders
                </div>
              ) : (
                upcoming.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      padding: '8px 10px',
                      borderRadius: 8,
                      border: '1px solid #e5e7eb',
                      marginBottom: 6,
                      backgroundColor: '#f9fafb',
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 8,
                          marginBottom: 2,
                        }}
                      >
                        <div
                          style={{
                            fontSize: 14,
                            color: '#111827',
                          }}
                        >
                          {r.title}
                        </div>
                        {r.priority !== undefined && r.priority > 0 && (
                          <span
                            style={{
                              fontSize: 10,
                              padding: '2px 6px',
                              borderRadius: 12,
                              backgroundColor: `${getPriorityColor(r.priority)}20`,
                              color: getPriorityColor(r.priority),
                              fontWeight: 600,
                            }}
                          >
                            {getPriorityLabel(r.priority)}
                          </span>
                        )}
                      </div>
                      {r.description && (
                        <div
                          style={{
                            fontSize: 12,
                            color: '#6b7280',
                            marginBottom: 2,
                          }}
                        >
                          {r.description}
                        </div>
                      )}
                      <div
                        style={{
                          fontSize: 12,
                          color: '#9ca3af',
                        }}
                      >
                        {formatDateTime(r.reminderTime)}
                      </div>
                    </div>
                    <button
                      type="button"
                      className="button-link"
                      onClick={() => handleDelete(r.id)}
                      style={{ color: '#b91c1c', marginLeft: 8 }}
                    >
                      Delete
                    </button>
                  </div>
                ))
              )}
            </div>

            <div
              style={{
                flex: 2,
                minWidth: 320,
                display: 'flex',
                flexDirection: 'column',
                gap: 16,
              }}
            >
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
                    marginBottom: 8,
                  }}
                >
                  Active reminders
                </div>
                {activeReminders.length === 0 ? (
                  <div style={{ fontSize: 13, color: '#6b7280' }}>
                    No active reminders
                  </div>
                ) : (
                  activeReminders.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #e5e7eb',
                        marginBottom: 6,
                      }}
                    >
                      <label
                        style={{
                          display: 'flex',
                          gap: 8,
                          cursor: 'pointer',
                          alignItems: 'flex-start',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={r.isCompleted}
                          onChange={() => handleToggleComplete(r)}
                          style={{ marginTop: 4 }}
                        />
                        <div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              marginBottom: 2,
                            }}
                          >
                            <div
                              style={{
                                fontSize: 14,
                                color: '#111827',
                              }}
                            >
                              {r.title}
                            </div>
                            {r.priority !== undefined && r.priority > 0 && (
                              <span
                                style={{
                                  fontSize: 10,
                                  padding: '2px 6px',
                                  borderRadius: 12,
                                  backgroundColor: `${getPriorityColor(r.priority)}20`,
                                  color: getPriorityColor(r.priority),
                                  fontWeight: 600,
                                }}
                              >
                                {getPriorityLabel(r.priority)}
                              </span>
                            )}
                          </div>
                          {r.description && (
                            <div
                              style={{
                                fontSize: 12,
                                color: '#6b7280',
                                marginBottom: 2,
                              }}
                            >
                              {r.description}
                            </div>
                          )}
                          <div
                            style={{
                              fontSize: 12,
                              color: '#9ca3af',
                            }}
                          >
                            {formatDateTime(r.reminderTime)}
                          </div>
                        </div>
                      </label>
                      <button
                        type="button"
                        className="button-link"
                        onClick={() => handleDelete(r.id)}
                        style={{ color: '#b91c1c' }}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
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
                    marginBottom: 8,
                  }}
                >
                  Completed
                </div>
                {completedReminders.length === 0 ? (
                  <div style={{ fontSize: 13, color: '#6b7280' }}>
                    No completed reminders
                  </div>
                ) : (
                  completedReminders.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        padding: '8px 10px',
                        borderRadius: 8,
                        border: '1px solid #e5e7eb',
                        marginBottom: 6,
                        backgroundColor: '#f9fafb',
                      }}
                    >
                      <label
                        style={{
                          display: 'flex',
                          gap: 8,
                          cursor: 'pointer',
                          alignItems: 'flex-start',
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={r.isCompleted}
                          onChange={() => handleToggleComplete(r)}
                          style={{ marginTop: 4 }}
                        />
                        <div>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              marginBottom: 2,
                            }}
                          >
                            <div
                              style={{
                                fontSize: 14,
                                color: '#6b7280',
                                textDecoration: 'line-through',
                              }}
                            >
                              {r.title}
                            </div>
                            {r.priority !== undefined && r.priority > 0 && (
                              <span
                                style={{
                                  fontSize: 10,
                                  padding: '2px 6px',
                                  borderRadius: 12,
                                  backgroundColor: `${getPriorityColor(r.priority)}20`,
                                  color: getPriorityColor(r.priority),
                                  fontWeight: 600,
                                }}
                              >
                                {getPriorityLabel(r.priority)}
                              </span>
                            )}
                          </div>
                          {r.description && (
                            <div
                              style={{
                                fontSize: 12,
                                color: '#9ca3af',
                                marginBottom: 2,
                              }}
                            >
                              {r.description}
                            </div>
                          )}
                          <div
                            style={{
                              fontSize: 12,
                              color: '#9ca3af',
                            }}
                          >
                            {formatDateTime(r.reminderTime)}
                          </div>
                        </div>
                      </label>
                      <button
                        type="button"
                        className="button-link"
                        onClick={() => handleDelete(r.id)}
                        style={{ color: '#b91c1c' }}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}

export default PlanPage


