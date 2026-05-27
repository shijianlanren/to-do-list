import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout.jsx'
import { backendBaseUrl } from '../config.js'
import { useAuth } from '../auth/AuthContext.jsx'

function HomePage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [lists, setLists] = useState([])
  const [allTags, setAllTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeAddTodoListId, setActiveAddTodoListId] = useState(null)
  const [newTodoTitle, setNewTodoTitle] = useState('')
  const [newTodoDescription, setNewTodoDescription] = useState('')
  const [newTodoDueDate, setNewTodoDueDate] = useState('')
  const [newTodoPriority, setNewTodoPriority] = useState(0)
  const [newTodoTagIds, setNewTodoTagIds] = useState([])
  const [creatingTodo, setCreatingTodo] = useState(false)
  const [addTodoError, setAddTodoError] = useState('')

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
    if (!iconName) return '\u{1F4C1}'
    const emojiRegex = /[\u{1F300}-\u{1F9FF}]/u
    if (emojiRegex.test(iconName)) {
      return iconName
    }
    if (iconName === 'inbox') return '\u{1F4E5}'
    if (iconName === 'megaphone') return '\u{1F4E2}'
    if (iconName === 'building') return '\u{1F3E2}'
    if (iconName === 'book') return '\u{1F4D6}'
    if (iconName === 'film') return '\u{1F3AC}'
    if (iconName === 'cart') return '\u{1F6D2}'
    if (iconName === 'document') return '\u{1F4C4}'
    if (iconName === 'checkmark') return '\u2713'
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

  const fetchLists = useCallback(async () => {
    if (!user?.id) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(`${backendBaseUrl}/api/lists/user/${user.id}`)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to load lists')
      }
      const data = await res.json()
      const listsWithTodos = await Promise.all(
        data.map(async (list) => {
          const todosRes = await fetch(
            `${backendBaseUrl}/api/todos/list/${list.id}/user/${user.id}`,
          )
          let todos = []
          if (todosRes.ok) {
            todos = await todosRes.json()
            todos = await Promise.all(
              todos.map(async (todo) => {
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
          }
          const completedCount = todos.filter((t) => t.isCompleted).length
          const totalCount = todos.length
          const uncompleted = todos.filter((t) => !t.isCompleted).slice(0, 5)
          const completed = todos.filter((t) => t.isCompleted).slice(0, 2)
          return {
            ...list,
            todos: [...uncompleted, ...completed],
            completedCount,
            totalCount,
          }
        }),
      )
      setLists(listsWithTodos)
    } catch (e) {
      setError(e.message || 'Failed to load lists')
    } finally {
      setLoading(false)
    }
  }, [user?.id])

  useEffect(() => {
    fetchLists()
  }, [fetchLists])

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

  const resetAddTodoForm = () => {
    setActiveAddTodoListId(null)
    setNewTodoTitle('')
    setNewTodoDescription('')
    setNewTodoDueDate('')
    setNewTodoPriority(0)
    setNewTodoTagIds([])
    setAddTodoError('')
  }

  const handleToggleNewTodoTag = (tagId) => {
    setNewTodoTagIds((prev) =>
      prev.includes(tagId)
        ? prev.filter((id) => id !== tagId)
        : [...prev, tagId],
    )
  }

  const handleCreateTodo = async (e, listId) => {
    e.preventDefault()
    if (!user?.id || !newTodoTitle.trim()) return
    setCreatingTodo(true)
    setAddTodoError('')
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/todos/list/${listId}/user/${user.id}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: newTodoTitle.trim(),
            description: newTodoDescription.trim() || null,
            priority: newTodoPriority,
            dueDate: newTodoDueDate || null,
            tagIds: newTodoTagIds.length > 0 ? newTodoTagIds : null,
          }),
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to create todo')
      }
      resetAddTodoForm()
      fetchLists()
    } catch (e) {
      setAddTodoError(e.message || 'Failed to create todo')
    } finally {
      setCreatingTodo(false)
    }
  }

  return (
    <AppLayout title="Overview">
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#b91c1c', marginBottom: 12 }}>{error}</div>}
      {!loading && !error && (
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 12,
            }}
          >
            <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>
              My lists
            </h2>
          </div>
          {lists.length === 0 ? (
            <div style={{ fontSize: 14, color: '#6b7280' }}>No lists yet</div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: 16,
              }}
            >
              {lists.map((list) => {
                const iconDisplay = getIconDisplay(list.icon)
                const isEmoji =
                  typeof iconDisplay === 'string' &&
                  /[\u{1F300}-\u{1F9FF}]/u.test(iconDisplay)
                const color = list.color || '#2563eb'
                const completedCount = list.completedCount || 0
                const totalCount = list.totalCount || 0
                return (
                  <div
                    key={list.id}
                    style={{
                      width: 240,
                      borderRadius: 12,
                      borderTop: `4px solid ${color}`,
                      backgroundColor: '#ffffff',
                      boxShadow:
                        '0 2px 6px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
                      padding: 12,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/lists/${list.id}`)}
                      style={{
                        cursor: 'pointer',
                        width: '100%',
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        textAlign: 'left',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: 6,
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <div
                            style={{
                              width: 32,
                              height: 32,
                              borderRadius: 8,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              backgroundColor: `${color}20`,
                              fontSize: 18,
                              color: isEmoji ? undefined : color,
                            }}
                          >
                            {iconDisplay}
                          </div>
                          <div
                            style={{
                              fontSize: 14,
                              fontWeight: 600,
                              color: '#111827',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {list.name}
                          </div>
                        </div>
                        <div
                          style={{
                            fontSize: 12,
                            color: '#6b7280',
                            display: 'flex',
                            alignItems: 'center',
                            gap: 4,
                          }}
                        >
                          <span>
                            {completedCount}/{totalCount}
                          </span>
                          <span style={{ fontSize: 14, color: '#9ca3af' }}>›</span>
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: 12,
                          color: '#6b7280',
                          marginBottom: 6,
                        }}
                      >
                        {list.isSystemDefault ? 'System list' : 'Custom list'}
                      </div>
                    </button>
                    <div
                      style={{
                        borderTop: '1px solid #e5e7eb',
                        marginTop: 4,
                        paddingTop: 6,
                        minHeight: 60,
                      }}
                    >
                      {list.todos && list.todos.length > 0 ? (
                        list.todos.map((todo) => (
                          <div
                            key={todo.id}
                            style={{
                              display: 'flex',
                              alignItems: 'flex-start',
                              gap: 8,
                              marginBottom: 6,
                            }}
                          >
                            <div
                              style={{
                                width: 16,
                                height: 16,
                                borderRadius: 999,
                                marginTop: 3,
                                border: todo.isCompleted
                                  ? 'none'
                                  : `2px solid ${color}`,
                                backgroundColor: todo.isCompleted ? color : 'transparent',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: 10,
                                color: '#ffffff',
                              }}
                            >
                              {todo.isCompleted ? '✓' : ''}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 6,
                                  marginBottom: 2,
                                }}
                              >
                                <div
                                  style={{
                                    fontSize: 13,
                                    color: todo.isCompleted ? '#9ca3af' : '#111827',
                                    textDecoration: todo.isCompleted
                                      ? 'line-through'
                                      : 'none',
                                  }}
                                >
                                  {todo.title}
                                </div>
                                {todo.priority !== undefined && todo.priority > 0 && (
                                  <span
                                    style={{
                                      fontSize: 9,
                                      padding: '1px 6px',
                                      borderRadius: 10,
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
                                    fontSize: 11,
                                    color: '#6b7280',
                                    marginTop: 2,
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
                                    gap: 4,
                                    marginTop: 3,
                                  }}
                                >
                                  {todo.tags.map((tag) => (
                                    <span
                                      key={tag.id}
                                      style={{
                                        fontSize: 10,
                                        padding: '2px 6px',
                                        borderRadius: 999,
                                        border: `1px solid ${tag.color}`,
                                        backgroundColor: `${tag.color}20`,
                                        color: tag.color,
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
                                    fontSize: 11,
                                    color: '#9ca3af',
                                    marginTop: 2,
                                  }}
                                >
                                  {formatDate(todo.dueDate)}
                                </div>
                              )}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div
                          style={{
                            fontSize: 12,
                            color: '#9ca3af',
                          }}
                        >
                          No todos yet
                        </div>
                      )}
                    </div>
                    {activeAddTodoListId === list.id ? (
                      <form
                        onSubmit={(e) => handleCreateTodo(e, list.id)}
                        style={{
                          borderTop: '1px solid #e5e7eb',
                          marginTop: 8,
                          paddingTop: 10,
                          display: 'grid',
                          gap: 8,
                        }}
                      >
                        <input
                          value={newTodoTitle}
                          onChange={(e) => setNewTodoTitle(e.target.value)}
                          placeholder="New todo title"
                          autoFocus
                          style={{
                            height: 34,
                            borderRadius: 8,
                            border: '1px solid #d1d5db',
                            padding: '0 10px',
                            fontSize: 13,
                          }}
                        />
                        <input
                          value={newTodoDescription}
                          onChange={(e) => setNewTodoDescription(e.target.value)}
                          placeholder="Description (optional)"
                          style={{
                            height: 34,
                            borderRadius: 8,
                            border: '1px solid #d1d5db',
                            padding: '0 10px',
                            fontSize: 13,
                          }}
                        />
                        <input
                          type="datetime-local"
                          value={newTodoDueDate}
                          onChange={(e) => setNewTodoDueDate(e.target.value)}
                          style={{
                            height: 34,
                            borderRadius: 8,
                            border: '1px solid #d1d5db',
                            padding: '0 10px',
                            fontSize: 13,
                          }}
                        />
                        <select
                          value={newTodoPriority}
                          onChange={(e) => setNewTodoPriority(Number(e.target.value))}
                          style={{
                            height: 34,
                            borderRadius: 8,
                            border: '1px solid #d1d5db',
                            padding: '0 10px',
                            fontSize: 13,
                            backgroundColor: '#fff',
                          }}
                        >
                          <option value={0}>Normal</option>
                          <option value={1}>Low</option>
                          <option value={2}>Medium</option>
                          <option value={3}>High</option>
                        </select>
                        {allTags.length > 0 && (
                          <div
                            style={{
                              display: 'flex',
                              flexWrap: 'wrap',
                              gap: 6,
                            }}
                          >
                            {allTags.map((tag) => {
                              const selected = newTodoTagIds.includes(tag.id)
                              return (
                                <button
                                  key={tag.id}
                                  type="button"
                                  onClick={() => handleToggleNewTodoTag(tag.id)}
                                  style={{
                                    border: `1px solid ${tag.color}`,
                                    borderRadius: 999,
                                    padding: '3px 7px',
                                    backgroundColor: selected
                                      ? tag.color
                                      : `${tag.color}20`,
                                    color: selected ? '#fff' : tag.color,
                                    cursor: 'pointer',
                                    fontSize: 11,
                                    fontWeight: 600,
                                  }}
                                >
                                  {tag.name}
                                </button>
                              )
                            })}
                          </div>
                        )}
                        {addTodoError && (
                          <div style={{ fontSize: 12, color: '#b91c1c' }}>
                            {addTodoError}
                          </div>
                        )}
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: 8,
                          }}
                        >
                          <button
                            type="button"
                            onClick={resetAddTodoForm}
                            style={{
                              height: 30,
                              padding: '0 10px',
                              borderRadius: 8,
                              border: '1px solid #d1d5db',
                              backgroundColor: '#fff',
                              color: '#4b5563',
                              cursor: 'pointer',
                              fontSize: 12,
                              fontWeight: 600,
                            }}
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            disabled={!newTodoTitle.trim() || creatingTodo}
                            style={{
                              height: 30,
                              padding: '0 12px',
                              borderRadius: 8,
                              border: 'none',
                              backgroundColor:
                                !newTodoTitle.trim() || creatingTodo
                                  ? '#9ca3af'
                                  : color,
                              color: '#fff',
                              cursor:
                                !newTodoTitle.trim() || creatingTodo
                                  ? 'default'
                                  : 'pointer',
                              fontSize: 12,
                              fontWeight: 700,
                            }}
                          >
                            {creatingTodo ? 'Adding...' : 'Add'}
                          </button>
                        </div>
                      </form>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          resetAddTodoForm()
                          setActiveAddTodoListId(list.id)
                        }}
                        style={{
                          width: '100%',
                          height: 34,
                          borderRadius: 8,
                          border: 'none',
                          backgroundColor: color,
                          color: '#fff',
                          cursor: 'pointer',
                          fontSize: 13,
                          fontWeight: 700,
                          marginTop: 8,
                        }}
                      >
                        + Add Todo
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </AppLayout>
  )
}

export default HomePage
