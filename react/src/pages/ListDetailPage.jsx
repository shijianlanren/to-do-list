import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import AppLayout from '../components/AppLayout.jsx'
import { backendBaseUrl } from '../config.js'
import { useAuth } from '../auth/AuthContext.jsx'

function ListDetailPage() {
  const { user } = useAuth()
  const { listId } = useParams()
  const navigate = useNavigate()
  const numericListId = Number(listId)

  const [listInfo, setListInfo] = useState(null)
  const [todos, setTodos] = useState([])
  const [filteredTodos, setFilteredTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchQuery, setSearchQuery] = useState('')

  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [newDueDate, setNewDueDate] = useState('')
  const [newPriority, setNewPriority] = useState(0)
  const [newTagIds, setNewTagIds] = useState([])
  const [creating, setCreating] = useState(false)
  const [allTags, setAllTags] = useState([])
  const [editingTodo, setEditingTodo] = useState(null)
  const [editTitle, setEditTitle] = useState('')
  const [editDescription, setEditDescription] = useState('')
  const [editDueDate, setEditDueDate] = useState('')
  const [editPriority, setEditPriority] = useState(0)
  const [editTagIds, setEditTagIds] = useState([])
  const [editIsStarred, setEditIsStarred] = useState(false)
  const [savingEdit, setSavingEdit] = useState(false)

  useEffect(() => {
    if (!user?.id || Number.isNaN(numericListId)) return

    const fetchData = async () => {
      setLoading(true)
      setError('')
      try {
        let todosUrl = ''
        if (numericListId === -1) {
          todosUrl = `${backendBaseUrl}/api/todos/all/user/${user.id}`
        } else if (numericListId === -2) {
          todosUrl = `${backendBaseUrl}/api/todos/completed/user/${user.id}`
        } else {
          todosUrl = `${backendBaseUrl}/api/todos/list/${numericListId}/user/${user.id}`
        }

        const [listsRes, todosRes] = await Promise.all([
          numericListId > 0
            ? fetch(`${backendBaseUrl}/api/lists/user/${user.id}`)
            : Promise.resolve({ ok: true, json: async () => [] }),
          fetch(todosUrl),
        ])

        if (numericListId > 0 && !listsRes.ok) {
          const text = await listsRes.text()
          throw new Error(text || 'Failed to load list')
        }
        if (!todosRes.ok) {
          const text = await todosRes.text()
          throw new Error(text || 'Failed to load todos')
        }

        if (numericListId > 0) {
          const listsData = await listsRes.json()
          const targetList = listsData.find((l) => l.id === numericListId) || null
          setListInfo(targetList)
        } else {
          setListInfo(
            numericListId === -1
              ? { name: 'All', icon: '📄', color: '#007AFF' }
              : { name: 'Completed', icon: '✓', color: '#666' },
          )
        }

        const todosData = await todosRes.json()
        const todosWithTags = await Promise.all(
          todosData.map(async (todo) => {
            const tagsRes = await fetch(
              `${backendBaseUrl}/api/tags/todo/${todo.id}`,
            )
            if (tagsRes.ok) {
              const tags = await tagsRes.json()
              return { ...todo, tags }
            }
            return todo
          }),
        )
        setTodos(todosWithTags)
        setFilteredTodos(todosWithTags)
      } catch (e) {
        setError(e.message || 'Failed to load data')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [user, numericListId])

  useEffect(() => {
    if (!user?.id) return

    const fetchTags = async () => {
      try {
        const res = await fetch(`${backendBaseUrl}/api/tags/user/${user.id}`)
        if (res.ok) {
          const tags = await res.json()
          setAllTags(tags)
        }
      } catch {
        setAllTags([])
      }
    }

    fetchTags()
  }, [user?.id])

  const handleCreateTodo = async (e) => {
    e.preventDefault()
    if (!user?.id || !newTitle.trim() || Number.isNaN(numericListId)) {
      return
    }
    setCreating(true)
    setError('')
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/todos/list/${numericListId}/user/${user.id}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: newTitle.trim(),
            description: newDescription.trim() || null,
            priority: newPriority,
            dueDate: newDueDate || null,
            tagIds: newTagIds.length > 0 ? newTagIds : null,
          }),
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to create todo')
      }
      const created = await res.json()
      const tagsRes = await fetch(
        `${backendBaseUrl}/api/tags/todo/${created.id}`,
      )
      let createdWithTags = created
      if (tagsRes.ok) {
        const tags = await tagsRes.json()
        createdWithTags = { ...created, tags }
      }
      setTodos((prev) => [createdWithTags, ...prev])
      setNewTitle('')
      setNewDescription('')
      setNewDueDate('')
      setNewPriority(0)
      setNewTagIds([])
    } catch (e) {
      setError(e.message || 'Failed to create todo')
    } finally {
      setCreating(false)
    }
  }

  const handleToggleComplete = async (todo) => {
    if (!user?.id) return
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/todos/${todo.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isCompleted: !todo.isCompleted }),
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to update todo')
      }
      const updated = await res.json()
      setTodos((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    } catch (e) {
      setError(e.message || 'Failed to update todo')
    }
  }

  useEffect(() => {
    if (!searchQuery.trim()) {
      setFilteredTodos(todos)
      return
    }

    const query = searchQuery.toLowerCase().trim()
    const filtered = todos.filter((todo) => {
      const titleMatch = todo.title?.toLowerCase().includes(query) || false
      const descriptionMatch =
        todo.description?.toLowerCase().includes(query) || false
      const tagMatch =
        todo.tags?.some((tag) => tag.name.toLowerCase().includes(query)) ||
        false
      return titleMatch || descriptionMatch || tagMatch
    })
    setFilteredTodos(filtered)
  }, [searchQuery, todos])

  const handleToggleStar = async (todo) => {
    if (!user?.id) return
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/todos/${todo.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isStarred: !todo.isStarred }),
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to update todo')
      }
      const updated = await res.json()
      const tagsRes = await fetch(
        `${backendBaseUrl}/api/tags/todo/${updated.id}`,
      )
      let updatedWithTags = updated
      if (tagsRes.ok) {
        const tags = await tagsRes.json()
        updatedWithTags = { ...updated, tags }
      }
      setTodos((prev) =>
        prev.map((t) => (t.id === updatedWithTags.id ? updatedWithTags : t)),
      )
    } catch (e) {
      setError(e.message || 'Failed to update todo')
    }
  }

  const toDateTimeLocalValue = (dateStr) => {
    if (!dateStr) return ''
    const date = new Date(dateStr)
    if (Number.isNaN(date.getTime())) {
      return ''
    }
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hours = String(date.getHours()).padStart(2, '0')
    const minutes = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day}T${hours}:${minutes}`
  }

  const handleStartEdit = (todo) => {
    setEditingTodo(todo)
    setEditTitle(todo.title || '')
    setEditDescription(todo.description || '')
    setEditDueDate(toDateTimeLocalValue(todo.dueDate))
    setEditPriority(todo.priority || 0)
    setEditTagIds(todo.tags?.map((tag) => tag.id) || [])
    setEditIsStarred(!!todo.isStarred)
    setError('')
  }

  const handleCancelEdit = () => {
    setEditingTodo(null)
    setEditTitle('')
    setEditDescription('')
    setEditDueDate('')
    setEditPriority(0)
    setEditTagIds([])
    setEditIsStarred(false)
  }

  const handleToggleEditTag = (tagId) => {
    setEditTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId],
    )
  }

  const handleToggleNewTag = (tagId) => {
    setNewTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId],
    )
  }

  const handleUpdateTodo = async (e) => {
    e.preventDefault()
    if (!user?.id || !editingTodo || !editTitle.trim()) return

    setSavingEdit(true)
    setError('')
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/todos/${editingTodo.id}/user/${user.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: editTitle.trim(),
            description: editDescription.trim() || null,
            isCompleted: editingTodo.isCompleted,
            isStarred: editIsStarred,
            priority: editPriority,
            dueDate: editDueDate || null,
            tagIds: editTagIds,
          }),
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to update todo')
      }

      const updated = await res.json()
      const tagsRes = await fetch(
        `${backendBaseUrl}/api/tags/todo/${updated.id}`,
      )
      let updatedWithTags = updated
      if (tagsRes.ok) {
        const tags = await tagsRes.json()
        updatedWithTags = { ...updated, tags }
      }
      setTodos((prev) =>
        prev.map((t) => (t.id === updatedWithTags.id ? updatedWithTags : t)),
      )
      handleCancelEdit()
    } catch (e) {
      setError(e.message || 'Failed to update todo')
    } finally {
      setSavingEdit(false)
    }
  }

  const handleDeleteTodo = async (todoId) => {
    if (!user?.id) return
    if (!window.confirm('Are you sure you want to delete this todo?')) {
      return
    }
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/todos/${todoId}/user/${user.id}`,
        {
          method: 'DELETE',
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to delete todo')
      }
      setTodos((prev) => prev.filter((t) => t.id !== todoId))
    } catch (e) {
      setError(e.message || 'Failed to delete todo')
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return ''
    try {
      const date = new Date(dateStr)
      const month = date.getMonth() + 1
      const day = date.getDate()
      const hours = date.getHours()
      const minutes = date.getMinutes()
      if (hours === 0 && minutes === 0) {
        return `${month}/${day}`
      }
      const hh = String(hours).padStart(2, '0')
      const mm = String(minutes).padStart(2, '0')
      return `${month}/${day} ${hh}:${mm}`
    } catch {
      return ''
    }
  }

  const getIconDisplay = (iconName) => {
    if (!iconName) return '📁'
    const emojiRegex = /[\u{1F300}-\u{1F9FF}]/u
    if (emojiRegex.test(iconName)) {
      return iconName
    }
    if (iconName === 'inbox') return '📥'
    if (iconName === 'megaphone') return '📢'
    if (iconName === 'building') return '🏢'
    if (iconName === 'book') return '📖'
    if (iconName === 'film') return '🎬'
    if (iconName === 'cart') return '🛒'
    if (iconName === 'document') return '📄'
    if (iconName === 'checkmark') return '✓'
    return iconName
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

  const headerTitle = listInfo ? listInfo.name : 'List'
  const listColor = listInfo?.color || '#007AFF'
  const uncompletedTodos = filteredTodos.filter((t) => !t.isCompleted)
  const completedTodos = filteredTodos.filter((t) => t.isCompleted)

  return (
    <AppLayout title={headerTitle}>
      <button
        className="button-link"
        type="button"
        onClick={() => navigate(-1)}
        style={{ marginBottom: 12 }}
      >
        ← Back
      </button>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#b91c1c', marginBottom: 12 }}>{error}</div>}
      {!loading && !error && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
              padding: '12px 16px',
              backgroundColor: listColor,
              borderRadius: 12,
              color: '#fff',
            }}
          >
            <div style={{ fontSize: 24 }}>{getIconDisplay(listInfo?.icon)}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 20, fontWeight: 600 }}>{headerTitle}</div>
            </div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>
              {completedTodos.length}/{filteredTodos.length}
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: 640,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                position: 'absolute',
                left: 16,
                top: '50%',
                transform: 'translateY(-50%)',
                fontSize: 18,
                color: '#6b7280',
                pointerEvents: 'none',
              }}
            >
              🔍
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by name, description, or tag..."
              style={{
                width: '100%',
                height: 48,
                backgroundColor: '#fff',
                borderRadius: 12,
                border: '2px solid #e5e7eb',
                padding: '0 16px 0 48px',
                fontSize: 16,
                color: '#1a1a1a',
                boxShadow:
                  '0 2px 4px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
                transition: 'border-color 0.2s, box-shadow 0.2s',
              }}
              onFocus={(e) => {
                e.target.style.borderColor = listColor
                e.target.style.boxShadow = `0 0 0 3px ${listColor}20`
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb'
                e.target.style.boxShadow =
                  '0 2px 4px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)'
              }}
            />
          </div>

          {numericListId !== -1 && numericListId !== -2 && (
            <form
              onSubmit={handleCreateTodo}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
                marginBottom: 24,
                maxWidth: 480,
              }}
            >
              <input
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="New todo title"
                style={{
                  height: 36,
                  borderRadius: 6,
                  border: '1px solid #e5e7eb',
                  padding: '0 10px',
                  fontSize: 14,
                }}
              />
              <input
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Description (optional)"
                style={{
                  height: 36,
                  borderRadius: 6,
                  border: '1px solid #e5e7eb',
                  padding: '0 10px',
                  fontSize: 14,
                }}
              />
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <label
                  style={{
                    fontSize: 14,
                    color: '#6b7280',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Due Date:
                </label>
                <input
                  type="datetime-local"
                  value={newDueDate}
                  onChange={(e) => setNewDueDate(e.target.value)}
                  style={{
                    flex: 1,
                    height: 36,
                    borderRadius: 6,
                    border: '1px solid #e5e7eb',
                    padding: '0 10px',
                    fontSize: 14,
                  }}
                />
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}
              >
                <label
                  style={{
                    fontSize: 14,
                    color: '#6b7280',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Priority:
                </label>
                <select
                  value={newPriority}
                  onChange={(e) => setNewPriority(Number(e.target.value))}
                  style={{
                    flex: 1,
                    height: 36,
                    borderRadius: 6,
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
              {allTags.length > 0 && (
                <div style={{ display: 'grid', gap: 8 }}>
                  <div style={{ fontSize: 14, color: '#6b7280' }}>Tags:</div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                    {allTags.map((tag) => {
                      const selected = newTagIds.includes(tag.id)
                      return (
                        <button
                          key={tag.id}
                          type="button"
                          onClick={() => handleToggleNewTag(tag.id)}
                          style={{
                            border: `1px solid ${tag.color}`,
                            borderRadius: 14,
                            padding: '5px 10px',
                            backgroundColor: selected
                              ? tag.color
                              : `${tag.color}20`,
                            color: selected ? '#fff' : tag.color,
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {tag.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              )}
              <button
                type="submit"
                disabled={!newTitle.trim() || creating}
                style={{
                  alignSelf: 'flex-start',
                  height: 32,
                  padding: '0 14px',
                  borderRadius: 6,
                  border: 'none',
                  fontSize: 13,
                  fontWeight: 600,
                  cursor: creating ? 'default' : 'pointer',
                  backgroundColor: creating ? '#9ca3af' : listColor,
                  color: '#ffffff',
                }}
              >
                {creating ? 'Creating...' : 'Add todo'}
              </button>
            </form>
          )}

          {editingTodo && (
            <div
              style={{
                position: 'fixed',
                inset: 0,
                zIndex: 20,
                backgroundColor: 'rgba(15, 23, 42, 0.35)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 20,
              }}
              onClick={handleCancelEdit}
            >
              <form
                onSubmit={handleUpdateTodo}
                onClick={(e) => e.stopPropagation()}
                style={{
                  width: '100%',
                  maxWidth: 560,
                  maxHeight: '90vh',
                  overflowY: 'auto',
                  backgroundColor: '#fff',
                  borderRadius: 12,
                  padding: 20,
                  boxShadow: '0 20px 40px rgba(15, 23, 42, 0.2)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    marginBottom: 16,
                  }}
                >
                  <div>
                    <div style={{ fontSize: 20, fontWeight: 700 }}>
                      Edit todo
                    </div>
                    <div style={{ fontSize: 13, color: '#6b7280' }}>
                      {headerTitle}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 16,
                      border: 'none',
                      backgroundColor: '#f3f4f6',
                      cursor: 'pointer',
                      fontSize: 18,
                      color: '#6b7280',
                    }}
                  >
                    x
                  </button>
                </div>
                <div style={{ display: 'grid', gap: 12 }}>
                  <label style={{ display: 'grid', gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Title</span>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      autoFocus
                      style={{
                        height: 40,
                        borderRadius: 8,
                        border: '1px solid #d1d5db',
                        padding: '0 12px',
                        fontSize: 15,
                      }}
                    />
                  </label>
                  <label style={{ display: 'grid', gap: 6 }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>
                      Description
                    </span>
                    <textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      rows={4}
                      style={{
                        resize: 'vertical',
                        borderRadius: 8,
                        border: '1px solid #d1d5db',
                        padding: 12,
                        fontSize: 15,
                        fontFamily: 'inherit',
                      }}
                    />
                  </label>
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '1fr 160px',
                      gap: 12,
                    }}
                  >
                    <label style={{ display: 'grid', gap: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>
                        Due date
                      </span>
                      <input
                        type="datetime-local"
                        value={editDueDate}
                        onChange={(e) => setEditDueDate(e.target.value)}
                        style={{
                          height: 40,
                          borderRadius: 8,
                          border: '1px solid #d1d5db',
                          padding: '0 12px',
                          fontSize: 15,
                        }}
                      />
                    </label>
                    <label style={{ display: 'grid', gap: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>
                        Priority
                      </span>
                      <select
                        value={editPriority}
                        onChange={(e) => setEditPriority(Number(e.target.value))}
                        style={{
                          height: 40,
                          borderRadius: 8,
                          border: '1px solid #d1d5db',
                          padding: '0 12px',
                          fontSize: 15,
                          backgroundColor: '#fff',
                        }}
                      >
                        <option value={0}>Normal</option>
                        <option value={1}>Low</option>
                        <option value={2}>Medium</option>
                        <option value={3}>High</option>
                      </select>
                    </label>
                  </div>
                  <label
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      fontSize: 14,
                      color: '#374151',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={editIsStarred}
                      onChange={(e) => setEditIsStarred(e.target.checked)}
                    />
                    Starred
                  </label>
                  {allTags.length > 0 && (
                    <div style={{ display: 'grid', gap: 8 }}>
                      <div style={{ fontSize: 13, fontWeight: 600 }}>Tags</div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                        {allTags.map((tag) => {
                          const selected = editTagIds.includes(tag.id)
                          return (
                            <button
                              key={tag.id}
                              type="button"
                              onClick={() => handleToggleEditTag(tag.id)}
                              style={{
                                border: `1px solid ${tag.color}`,
                                borderRadius: 14,
                                padding: '5px 10px',
                                backgroundColor: selected
                                  ? tag.color
                                  : `${tag.color}20`,
                                color: selected ? '#fff' : tag.color,
                                fontSize: 12,
                                fontWeight: 600,
                                cursor: 'pointer',
                              }}
                            >
                              {tag.name}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    gap: 10,
                    marginTop: 18,
                  }}
                >
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    style={{
                      height: 36,
                      padding: '0 14px',
                      borderRadius: 8,
                      border: '1px solid #d1d5db',
                      backgroundColor: '#fff',
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!editTitle.trim() || savingEdit}
                    style={{
                      height: 36,
                      padding: '0 16px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor:
                        !editTitle.trim() || savingEdit ? '#9ca3af' : listColor,
                      color: '#fff',
                      fontWeight: 700,
                      cursor:
                        !editTitle.trim() || savingEdit ? 'default' : 'pointer',
                    }}
                  >
                    {savingEdit ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {filteredTodos.length === 0 ? (
            <div
              style={{
                fontSize: 18,
                color: '#666',
                textAlign: 'center',
                padding: '60px 20px',
              }}
            >
              {searchQuery.trim() ? 'No todos found' : 'No todos yet'}
            </div>
          ) : (
            <div style={{ maxWidth: 800 }}>
              {uncompletedTodos.length > 0 && (
                <div style={{ marginBottom: 24 }}>
                  {uncompletedTodos.map((todo) => (
                    <div
                      key={todo.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: 16,
                        borderRadius: 12,
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        marginBottom: 12,
                        boxShadow:
                          '0 2px 6px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          flex: 1,
                          gap: 12,
                        }}
                      >
                        <div
                          onClick={() => handleToggleComplete(todo)}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            border: `2px solid ${listColor}`,
                            backgroundColor: '#fff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            marginTop: 2,
                          }}
                        >
                          {todo.isCompleted && (
                            <div
                              style={{
                                width: 20,
                                height: 20,
                                borderRadius: 10,
                                backgroundColor: listColor,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 14,
                                color: '#fff',
                                fontWeight: 600,
                              }}
                            >
                              ✓
                            </div>
                          )}
                        </div>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              marginBottom: 4,
                            }}
                          >
                            <div
                              style={{
                                fontSize: 16,
                                color: '#1a1a1a',
                                fontWeight: 500,
                              }}
                            >
                              {todo.title}
                            </div>
                            {todo.priority !== undefined && todo.priority > 0 && (
                              <span
                                style={{
                                  fontSize: 11,
                                  padding: '2px 8px',
                                  borderRadius: 12,
                                  backgroundColor: `${getPriorityColor(todo.priority)}20`,
                                  color: getPriorityColor(todo.priority),
                                  fontWeight: 600,
                                }}
                              >
                                {getPriorityLabel(todo.priority)}
                              </span>
                            )}
                          </div>
                          {todo.description && (
                            <div
                              style={{
                                fontSize: 14,
                                color: '#666',
                                marginTop: 4,
                              }}
                            >
                              {todo.description}
                            </div>
                          )}
                          {todo.tags && todo.tags.length > 0 && (
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 6,
                                marginTop: 6,
                              }}
                            >
                              {todo.tags.map((tag) => (
                                <span
                                  key={tag.id}
                                  style={{
                                    fontSize: 11,
                                    padding: '4px 8px',
                                    borderRadius: 12,
                                    border: `1px solid ${tag.color}`,
                                    backgroundColor: `${tag.color}20`,
                                    color: tag.color,
                                    fontWeight: 500,
                                  }}
                                >
                                  {tag.name}
                                </span>
                              ))}
                            </div>
                          )}
                          {todo.dueDate && (
                            <div
                              style={{
                                fontSize: 12,
                                color: '#999',
                                marginTop: 4,
                              }}
                            >
                              {formatDate(todo.dueDate)}
                            </div>
                          )}
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleStar(todo)}
                          style={{
                            width: 28,
                            height: 28,
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            fontSize: 18,
                            color: todo.isStarred ? '#FFD700' : '#ccc',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ★
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(todo)}
                          title="Edit todo"
                          aria-label="Edit todo"
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: '#f5f7fa',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 18,
                            color: '#007AFF',
                            fontWeight: 700,
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTodo(todo.id)}
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: '#f5f7fa',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 20,
                            color: '#FF3B30',
                            fontWeight: 600,
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {completedTodos.length > 0 && (
                <div>
                  <div
                    style={{
                      fontSize: 18,
                      fontWeight: 600,
                      color: '#666',
                      marginBottom: 12,
                    }}
                  >
                    Completed
                  </div>
                  {completedTodos.map((todo) => (
                    <div
                      key={todo.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 12,
                        padding: 16,
                        borderRadius: 12,
                        backgroundColor: '#fff',
                        border: '1px solid #e5e7eb',
                        marginBottom: 12,
                        boxShadow:
                          '0 2px 6px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'flex-start',
                          flex: 1,
                          gap: 12,
                        }}
                      >
                        <div
                          onClick={() => handleToggleComplete(todo)}
                          style={{
                            width: 24,
                            height: 24,
                            borderRadius: 12,
                            backgroundColor: listColor,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                            marginTop: 2,
                            fontSize: 14,
                            color: '#fff',
                            fontWeight: 600,
                          }}
                        >
                          ✓
                        </div>
                        <div style={{ flex: 1 }}>
                          <div
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              marginBottom: 4,
                            }}
                          >
                            <div
                              style={{
                                fontSize: 16,
                                color: '#999',
                                fontWeight: 500,
                                textDecoration: 'line-through',
                              }}
                            >
                              {todo.title}
                            </div>
                            {todo.priority !== undefined && todo.priority > 0 && (
                              <span
                                style={{
                                  fontSize: 11,
                                  padding: '2px 8px',
                                  borderRadius: 12,
                                  backgroundColor: `${getPriorityColor(todo.priority)}20`,
                                  color: getPriorityColor(todo.priority),
                                  fontWeight: 600,
                                }}
                              >
                                {getPriorityLabel(todo.priority)}
                              </span>
                            )}
                          </div>
                          {todo.description && (
                            <div
                              style={{
                                fontSize: 14,
                                color: '#666',
                                marginTop: 4,
                              }}
                            >
                              {todo.description}
                            </div>
                          )}
                          {todo.tags && todo.tags.length > 0 && (
                            <div
                              style={{
                                display: 'flex',
                                flexWrap: 'wrap',
                                gap: 6,
                                marginTop: 6,
                              }}
                            >
                              {todo.tags.map((tag) => (
                                <span
                                  key={tag.id}
                                  style={{
                                    fontSize: 11,
                                    padding: '4px 8px',
                                    borderRadius: 12,
                                    border: `1px solid ${tag.color}`,
                                    backgroundColor: `${tag.color}20`,
                                    color: tag.color,
                                    fontWeight: 500,
                                  }}
                                >
                                  {tag.name}
                                </span>
                              ))}
                            </div>
                          )}
                          {todo.dueDate && (
                            <div
                              style={{
                                fontSize: 12,
                                color: '#999',
                                marginTop: 4,
                              }}
                            >
                              {formatDate(todo.dueDate)}
                            </div>
                          )}
                        </div>
                      </div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: 12,
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => handleToggleStar(todo)}
                          style={{
                            width: 28,
                            height: 28,
                            border: 'none',
                            background: 'none',
                            cursor: 'pointer',
                            fontSize: 18,
                            color: todo.isStarred ? '#FFD700' : '#ccc',
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ★
                        </button>
                        <button
                          type="button"
                          onClick={() => handleStartEdit(todo)}
                          title="Edit todo"
                          aria-label="Edit todo"
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: '#f5f7fa',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 18,
                            color: '#007AFF',
                            fontWeight: 700,
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ✎
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTodo(todo.id)}
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 14,
                            backgroundColor: '#f5f7fa',
                            border: 'none',
                            cursor: 'pointer',
                            fontSize: 20,
                            color: '#FF3B30',
                            fontWeight: 600,
                            padding: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          ×
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </AppLayout>
  )
}

export default ListDetailPage
