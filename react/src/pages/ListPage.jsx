import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import AppLayout from '../components/AppLayout.jsx'
import { backendBaseUrl } from '../config.js'
import { useAuth } from '../auth/AuthContext.jsx'

function ListPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [lists, setLists] = useState([])
  const [tags, setTags] = useState([])
  const [allCount, setAllCount] = useState(0)
  const [completedCount, setCompletedCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [smartListsExpanded, setSmartListsExpanded] = useState(true)
  const [myListsExpanded, setMyListsExpanded] = useState(true)
  const [tagsExpanded, setTagsExpanded] = useState(true)
  const [showAddForm, setShowAddForm] = useState(false)
  const [listName, setListName] = useState('')
  const [selectedColor, setSelectedColor] = useState('#007AFF')
  const [selectedIcon, setSelectedIcon] = useState('📥')
  const [creating, setCreating] = useState(false)
  const [error, setError] = useState('')

  const COLORS = [
    { name: 'Blue', value: '#007AFF' },
    { name: 'Brown', value: '#A2845E' },
    { name: 'Orange', value: '#FF9500' },
    { name: 'Green', value: '#34C759' },
    { name: 'Teal', value: '#5AC8FA' },
    { name: 'Red', value: '#FF3B30' },
    { name: 'Purple', value: '#AF52DE' },
  ]

  const ICONS = [
    '📋',
    '📥',
    '💪',
    '🧘',
    '🏃',
    '⚾',
    '🏀',
    '🎾',
    '🏆',
    '📖',
    '🔖',
    '🎁',
    '🎂',
    '👜',
    '🎓',
    '✨',
    '✏️',
    '⚠️',
    '📄',
    '⚗️',
    '✂️',
    '📁',
    '🏅',
    '☕',
    '💊',
    '🧠',
    '🏠',
    '🏢',
    '🏛️',
    '💻',
    '🎵',
    '🎮',
    '🐟',
    '🚗',
    '🏈',
    '🚚',
    '✈️',
    '🚂',
    '🚲',
    '⛵',
    '☀️',
  ]

  const getIconDisplay = (iconName) => {
    if (!iconName) return { display: '📁', isEmoji: false }
    const emojiRegex = /[\u{1F300}-\u{1F9FF}]/u
    if (emojiRegex.test(iconName)) {
      return { display: iconName, isEmoji: true }
    }
    const iconMap = {
      inbox: '📥',
      megaphone: '📢',
      building: '🏢',
      book: '📖',
      film: '🎬',
      cart: '🛒',
      document: '📄',
      checkmark: '✓',
    }
    if (iconMap[iconName]) {
      return { display: iconMap[iconName], isEmoji: false }
    }
    return { display: iconName, isEmoji: false }
  }

  const fetchLists = useCallback(async () => {
    if (!user?.id) return
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/lists/user/${user.id}`,
      )
      if (response.ok) {
        const data = await response.json()
        const uniqueLists = data.filter(
          (list, index, self) =>
            index === self.findIndex((l) => l.id === list.id),
        )
        const listsWithCounts = await Promise.all(
          uniqueLists.map(async (list) => {
            const countResponse = await fetch(
              `${backendBaseUrl}/api/lists/${list.id}/user/${user.id}/count`,
            )
            if (countResponse.ok) {
              const countData = await countResponse.json()
              return {
                ...list,
                todoCount: countData.total || 0,
                completedCount: countData.completed || 0,
              }
            }
            return { ...list, todoCount: 0, completedCount: 0 }
          }),
        )
        setLists(listsWithCounts)

        const allTodos = listsWithCounts.reduce(
          (sum, list) => sum + (list.todoCount || 0),
          0,
        )
        setAllCount(allTodos)

        const completedTodos = listsWithCounts.reduce(
          (sum, list) => sum + (list.completedCount || 0),
          0,
        )
        setCompletedCount(completedTodos)
      }
    } catch (e) {
      console.error('Error fetching lists:', e)
    }
  }, [user?.id])

  const fetchTags = useCallback(async () => {
    if (!user?.id) return
    try {
      const response = await fetch(
        `${backendBaseUrl}/api/tags/user/${user.id}`,
      )
      if (response.ok) {
        const data = await response.json()
        setTags(data)
      }
    } catch (e) {
      console.error('Error fetching tags:', e)
    }
  }, [user?.id])

  useEffect(() => {
    if (user?.id) {
      setLoading(true)
      Promise.all([fetchLists(), fetchTags()]).finally(() => {
        setLoading(false)
      })
    }
  }, [user?.id, fetchLists, fetchTags])

  const handleCreateList = async (e) => {
    e?.preventDefault()
    if (!user?.id || !listName.trim()) {
      setError('Please enter a list name')
      return
    }
    setError('')
    setCreating(true)
    try {
      const res = await fetch(`${backendBaseUrl}/api/lists/user/${user.id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: listName.trim(),
          icon: selectedIcon,
          color: selectedColor,
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to create list')
      }
      setListName('')
      setSelectedColor(COLORS[0].value)
      setSelectedIcon(ICONS[1])
      setShowAddForm(false)
      fetchLists()
    } catch (e) {
      setError(e.message || 'Failed to create list')
    } finally {
      setCreating(false)
    }
  }

  const systemLists = lists.filter((list) => list.isSystemDefault)
  const customLists = lists.filter((list) => !list.isSystemDefault)

  const renderListItem = (item, onClick) => {
    const iconInfo = getIconDisplay(item.icon)
    const color = item.color || '#2563eb'
    return (
      <div
        onClick={onClick}
        style={{
          display: 'flex',
          alignItems: 'center',
          padding: '12px',
          backgroundColor: '#fff',
          borderBottom: '1px solid #f5f7fa',
          cursor: 'pointer',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.backgroundColor = '#f9fafb'
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.backgroundColor = '#fff'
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
            color: iconInfo.isEmoji ? undefined : color,
            marginRight: 12,
          }}
        >
          {iconInfo.display}
        </div>
        <div
          style={{
            flex: 1,
            fontSize: 17,
            color: '#1a1a1a',
            fontWeight: 400,
          }}
        >
          {item.name}
        </div>
        <div
          style={{
            fontSize: 17,
            color: '#666',
            marginRight: 8,
          }}
        >
          {item.todoCount || 0}
        </div>
        <div style={{ fontSize: 20, color: '#999' }}>›</div>
      </div>
    )
  }

  if (loading) {
    return (
      <AppLayout title="List">
        <div>Loading...</div>
      </AppLayout>
    )
  }

  return (
    <AppLayout title="List">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 32 }}>
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
              cursor: 'pointer',
            }}
            onClick={() => setSmartListsExpanded(!smartListsExpanded)}
          >
            <h2 style={{ fontSize: 22, fontWeight: 600, color: '#1a1a1a' }}>
              Smart Lists {smartListsExpanded ? '▼' : '▶'}
            </h2>
          </div>
          {smartListsExpanded && (
            <div
              style={{
                backgroundColor: '#f5f7fa',
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              <div
                onClick={() => navigate('/lists/-1')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '12px',
                  backgroundColor: '#fff',
                  borderBottom: '1px solid #f5f7fa',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#fff'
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
                    backgroundColor: '#007AFF20',
                    fontSize: 18,
                    color: '#007AFF',
                    marginRight: 12,
                  }}
                >
                  📄
                </div>
                <div
                  style={{
                    flex: 1,
                    fontSize: 17,
                    color: '#1a1a1a',
                    fontWeight: 400,
                  }}
                >
                  All
                </div>
                <div
                  style={{
                    fontSize: 17,
                    color: '#666',
                    marginRight: 8,
                  }}
                >
                  {allCount}
                </div>
                <div style={{ fontSize: 20, color: '#999' }}>›</div>
              </div>
              <div
                onClick={() => navigate('/lists/-2')}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  padding: '12px',
                  backgroundColor: '#fff',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#f9fafb'
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#fff'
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
                    backgroundColor: 'rgba(102, 102, 102, 0.2)',
                    fontSize: 18,
                    color: '#666',
                    marginRight: 12,
                  }}
                >
                  ✓
                </div>
                <div
                  style={{
                    flex: 1,
                    fontSize: 17,
                    color: '#1a1a1a',
                    fontWeight: 400,
                  }}
                >
                  Completed
                </div>
                <div
                  style={{
                    fontSize: 17,
                    color: '#666',
                    marginRight: 8,
                  }}
                >
                  {completedCount}
                </div>
                <div style={{ fontSize: 20, color: '#999' }}>›</div>
              </div>
            </div>
          )}
        </div>

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                flex: 1,
                cursor: 'pointer',
              }}
              onClick={() => setMyListsExpanded(!myListsExpanded)}
            >
              <h2 style={{ fontSize: 22, fontWeight: 600, color: '#1a1a1a' }}>
                My Lists {myListsExpanded ? '▼' : '▶'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm(!showAddForm)}
              style={{
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: '#007AFF',
                border: 'none',
                color: '#fff',
                fontSize: 20,
                fontWeight: 600,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              +
            </button>
          </div>
          {showAddForm && (
            <div
              style={{
                backgroundColor: '#fff',
                borderRadius: 12,
                padding: 20,
                marginBottom: 16,
                boxShadow:
                  '0 2px 6px rgba(15, 23, 42, 0.08), 0 1px 2px rgba(15, 23, 42, 0.04)',
              }}
            >
              <div style={{ textAlign: 'center', marginBottom: 24 }}>
                <div
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 20,
                    backgroundColor: `${selectedColor}20`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 40,
                    margin: '0 auto',
                  }}
                >
                  {selectedIcon}
                </div>
              </div>
              <form onSubmit={handleCreateList}>
                <input
                  type="text"
                  placeholder="List Name"
                  value={listName}
                  onChange={(e) => setListName(e.target.value)}
                  autoFocus
                  style={{
                    width: '100%',
                    height: 48,
                    backgroundColor: '#f5f7fa',
                    borderRadius: 10,
                    padding: '0 16px',
                    fontSize: 17,
                    color: '#1a1a1a',
                    border: 'none',
                    marginBottom: 32,
                  }}
                />
                <div style={{ marginBottom: 32 }}>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 600,
                      color: '#1a1a1a',
                      marginBottom: 16,
                    }}
                  >
                    List Color
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 16,
                    }}
                  >
                    {COLORS.map((color) => (
                      <button
                        key={color.value}
                        type="button"
                        onClick={() => setSelectedColor(color.value)}
                        style={{
                          width: 44,
                          height: 44,
                          borderRadius: 22,
                          backgroundColor: color.value,
                          border:
                            selectedColor === color.value
                              ? '3px solid #007AFF'
                              : '3px solid transparent',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0,
                        }}
                      >
                        {selectedColor === color.value && (
                          <div
                            style={{
                              width: 20,
                              height: 20,
                              borderRadius: 10,
                              backgroundColor: '#fff',
                            }}
                          />
                        )}
                      </button>
                    ))}
                  </div>
                </div>
                <div style={{ marginBottom: 32 }}>
                  <div
                    style={{
                      fontSize: 17,
                      fontWeight: 600,
                      color: '#1a1a1a',
                      marginBottom: 16,
                    }}
                  >
                    List Icon
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 12,
                    }}
                  >
                    {ICONS.map((icon, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => setSelectedIcon(icon)}
                        style={{
                          width: 56,
                          height: 56,
                          borderRadius: 12,
                          backgroundColor:
                            selectedIcon === icon ? '#007AFF20' : '#f5f7fa',
                          border:
                            selectedIcon === icon
                              ? '2px solid #007AFF'
                              : '2px solid transparent',
                          cursor: 'pointer',
                          fontSize: 28,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          padding: 0,
                        }}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
                {error && (
                  <div
                    style={{
                      color: '#b91c1c',
                      fontSize: 14,
                      marginBottom: 12,
                    }}
                  >
                    {error}
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    gap: 12,
                    justifyContent: 'flex-end',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddForm(false)
                      setListName('')
                      setSelectedColor(COLORS[0].value)
                      setSelectedIcon(ICONS[1])
                      setError('')
                    }}
                    style={{
                      padding: '10px 20px',
                      borderRadius: 8,
                      border: '1px solid #e5e7eb',
                      backgroundColor: '#f3f4f6',
                      color: '#666',
                      fontSize: 16,
                      fontWeight: 500,
                      cursor: 'pointer',
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={!listName.trim() || creating}
                    style={{
                      padding: '10px 20px',
                      borderRadius: 8,
                      border: 'none',
                      backgroundColor:
                        !listName.trim() || creating ? '#ccc' : '#007AFF',
                      color: '#fff',
                      fontSize: 16,
                      fontWeight: 600,
                      cursor:
                        !listName.trim() || creating ? 'not-allowed' : 'pointer',
                    }}
                  >
                    {creating ? 'Creating...' : 'Create'}
                  </button>
                </div>
              </form>
            </div>
          )}
          {myListsExpanded && (
            <div
              style={{
                backgroundColor: '#f5f7fa',
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              {systemLists.map((list) =>
                renderListItem(list, () => {
                  navigate(`/lists/${list.id}`)
                }),
              )}
              {customLists.map((list) =>
                renderListItem(list, () => {
                  navigate(`/lists/${list.id}`)
                }),
              )}
            </div>
          )}
        </div>

        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 12,
              cursor: 'pointer',
            }}
            onClick={() => setTagsExpanded(!tagsExpanded)}
          >
            <h2 style={{ fontSize: 22, fontWeight: 600, color: '#1a1a1a' }}>
              Tags {tagsExpanded ? '▼' : '▶'}
            </h2>
          </div>
          {tagsExpanded && (
            <div
              style={{
                backgroundColor: '#f5f7fa',
                borderRadius: 12,
                overflow: 'hidden',
              }}
            >
              {tags.length === 0 ? (
                <div
                  style={{
                    padding: 20,
                    textAlign: 'center',
                    backgroundColor: '#fff',
                  }}
                >
                  <div style={{ fontSize: 16, color: '#999', marginBottom: 12 }}>
                    No tags yet
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/tags')}
                    style={{
                      padding: '6px 12px',
                      backgroundColor: '#007AFF',
                      borderRadius: 6,
                      border: 'none',
                      color: '#fff',
                      fontSize: 14,
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Manage Tags
                  </button>
                </div>
              ) : (
                tags.map((tag) => (
                  <div
                    key={tag.id}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '12px',
                      backgroundColor: '#fff',
                      borderBottom: '1px solid #f5f7fa',
                    }}
                  >
                    <div
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 8,
                        backgroundColor: tag.color,
                        marginRight: 12,
                      }}
                    />
                    <div
                      style={{
                        flex: 1,
                        fontSize: 17,
                        color: '#1a1a1a',
                        fontWeight: 400,
                      }}
                    >
                      {tag.name}
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate('/tags')}
                      style={{
                        padding: '6px 12px',
                        backgroundColor: '#007AFF',
                        borderRadius: 6,
                        border: 'none',
                        color: '#fff',
                        fontSize: 14,
                        fontWeight: 600,
                        cursor: 'pointer',
                      }}
                    >
                      Manage
                    </button>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}

export default ListPage

