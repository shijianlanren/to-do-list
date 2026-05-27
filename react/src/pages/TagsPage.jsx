import { useCallback, useEffect, useState } from 'react'
import AppLayout from '../components/AppLayout.jsx'
import { backendBaseUrl } from '../config.js'
import { useAuth } from '../auth/AuthContext.jsx'

const COLORS = [
  '#FF3B30',
  '#FF9500',
  '#FFCC00',
  '#34C759',
  '#5AC8FA',
  '#007AFF',
  '#5856D6',
  '#AF52DE',
  '#FF2D55',
  '#FF6B9D',
  '#C7C7CC',
  '#8E8E93',
  '#A2845E',
  '#32D74B',
  '#64D2FF',
]

function TagsPage() {
  const { user } = useAuth()
  const [tags, setTags] = useState([])
  const [loading, setLoading] = useState(true)
  const [editingTag, setEditingTag] = useState(null)
  const [tagName, setTagName] = useState('')
  const [selectedColor, setSelectedColor] = useState(COLORS[0])
  const [error, setError] = useState('')

  const fetchTags = useCallback(async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      setError('')
      const res = await fetch(`${backendBaseUrl}/api/tags/user/${user.id}`)
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to load tags')
      }
      const data = await res.json()
      setTags(data)
    } catch (e) {
      setError(e.message || 'Failed to load tags')
    } finally {
      setLoading(false)
    }
  }, [user, setTags])

  useEffect(() => {
    fetchTags()
  }, [fetchTags])

  const resetForm = () => {
    setEditingTag(null)
    setTagName('')
    setSelectedColor(COLORS[0])
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!user?.id || !tagName.trim()) {
      setError('Please enter a tag name')
      return
    }
    setError('')
    try {
      const isEdit = !!editingTag
      const url = isEdit
        ? `${backendBaseUrl}/api/tags/${editingTag.id}/user/${user.id}`
        : `${backendBaseUrl}/api/tags/user/${user.id}`
      const method = isEdit ? 'PUT' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: tagName.trim(),
          color: selectedColor,
        }),
      })
      if (!res.ok) {
        const text = await res.text()
        throw new Error(
          text || (isEdit ? 'Failed to update tag' : 'Failed to create tag'),
        )
      }
      resetForm()
      fetchTags()
    } catch (e) {
      setError(e.message || 'Operation failed')
    }
  }

  const handleDelete = async (tag) => {
    if (!user?.id) return
    if (!window.confirm(`Delete tag "${tag.name}"?`)) {
      return
    }
    setError('')
    try {
      const res = await fetch(
        `${backendBaseUrl}/api/tags/${tag.id}/user/${user.id}`,
        {
          method: 'DELETE',
        },
      )
      if (!res.ok) {
        const text = await res.text()
        throw new Error(text || 'Failed to delete tag')
      }
      if (editingTag && editingTag.id === tag.id) {
        resetForm()
      }
      fetchTags()
    } catch (e) {
      setError(e.message || 'Failed to delete tag')
    }
  }

  return (
    <AppLayout title="Tags">
      <div
        style={{
          display: 'flex',
          gap: 24,
          alignItems: 'flex-start',
        }}
      >
        <form
          onSubmit={handleSubmit}
          style={{
            width: 320,
            backgroundColor: '#ffffff',
            borderRadius: 12,
            padding: 16,
            boxShadow:
              '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}
        >
          <div
            style={{
              fontSize: 14,
              fontWeight: 600,
              color: '#111827',
            }}
          >
            {editingTag ? 'Edit tag' : 'Create tag'}
          </div>
          <label
            style={{
              fontSize: 13,
              color: '#4b5563',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            Name
            <input
              value={tagName}
              onChange={(e) => setTagName(e.target.value)}
              placeholder="Tag name"
              style={{
                height: 36,
                borderRadius: 8,
                border: '1px solid #e5e7eb',
                padding: '0 10px',
                fontSize: 14,
              }}
            />
          </label>
          <div
            style={{
              fontSize: 13,
              color: '#4b5563',
            }}
          >
            Color
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
            }}
          >
            {COLORS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => setSelectedColor(color)}
                style={{
                  width: 26,
                  height: 26,
                  borderRadius: '50%',
                  border:
                    selectedColor === color
                      ? '2px solid #111827'
                      : '2px solid transparent',
                  padding: 0,
                  cursor: 'pointer',
                  backgroundColor: color,
                }}
              />
            ))}
          </div>
          {error && (
            <div style={{ fontSize: 12, color: '#b91c1c' }}>{error}</div>
          )}
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: 8,
              marginTop: 4,
            }}
          >
            {editingTag && (
              <button
                type="button"
                onClick={resetForm}
                className="button-link"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              style={{
                height: 32,
                padding: '0 16px',
                borderRadius: 6,
                border: 'none',
                backgroundColor: '#2563eb',
                color: '#ffffff',
                fontSize: 13,
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              {editingTag ? 'Update' : 'Create'}
            </button>
          </div>
        </form>

        <div
          style={{
            flex: 1,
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
            My tags
          </div>
          {loading ? (
            <div style={{ fontSize: 13, color: '#6b7280' }}>Loading...</div>
          ) : tags.length === 0 ? (
            <div style={{ fontSize: 13, color: '#6b7280' }}>No tags yet</div>
          ) : (
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 8,
              }}
            >
              {tags.map((tag) => (
                <div
                  key={tag.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '8px 10px',
                    borderRadius: 8,
                    border: '1px solid #e5e7eb',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <span
                      style={{
                        width: 16,
                        height: 16,
                        borderRadius: 999,
                        backgroundColor: tag.color,
                      }}
                    />
                    <span style={{ fontSize: 14, color: '#111827' }}>
                      {tag.name}
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      className="button-link"
                      onClick={() => {
                        setEditingTag(tag)
                        setTagName(tag.name)
                        setSelectedColor(tag.color)
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className="button-link"
                      onClick={() => handleDelete(tag)}
                      style={{ color: '#b91c1c' }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppLayout>
  )
}

export default TagsPage


