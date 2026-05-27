import { useCallback, useEffect, useMemo, useState } from 'react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import AppLayout from '../components/AppLayout.jsx'
import { backendBaseUrl } from '../config.js'
import { useAuth } from '../auth/AuthContext.jsx'

function AnalyticsPage() {
  const { user } = useAuth()
  const [lists, setLists] = useState([])
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const fetchData = useCallback(async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      setError('')
      const [listsRes, todosRes] = await Promise.all([
        fetch(`${backendBaseUrl}/api/lists/user/${user.id}`),
        fetch(`${backendBaseUrl}/api/todos/all/user/${user.id}`),
      ])
      if (!listsRes.ok) {
        const text = await listsRes.text()
        throw new Error(text || 'Failed to load lists')
      }
      if (!todosRes.ok) {
        const text = await todosRes.text()
        throw new Error(text || 'Failed to load todos')
      }
      const listsData = await listsRes.json()
      const todosData = await todosRes.json()
      setLists(listsData)
      setTodos(todosData)
    } catch (e) {
      setError(e.message || 'Failed to load analytics')
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    fetchData()
  }, [fetchData])

  const summary = useMemo(() => {
    const total = todos.length
    const completed = todos.filter((t) => t.isCompleted).length
    const pending = total - completed
    const completionRate = total === 0 ? 0 : Math.round((completed / total) * 100)
    return { total, completed, pending, completionRate }
  }, [todos])

  const listStats = useMemo(() => {
    const counts = new Map()
    todos.forEach((t) => {
      const entry = counts.get(t.listId) || { total: 0, completed: 0 }
      entry.total += 1
      if (t.isCompleted) entry.completed += 1
      counts.set(t.listId, entry)
    })
    const enriched = lists
      .map((l) => {
        const c = counts.get(l.id) || { total: 0, completed: 0 }
        return {
          id: l.id,
          name: l.name,
          color: l.color,
          total: c.total,
          completed: c.completed,
        }
      })
      .filter((item) => item.total > 0)
      .sort((a, b) => b.total - a.total)
    return enriched
  }, [lists, todos])

  const statusDistribution = useMemo(() => {
    const completed = todos.filter((t) => t.isCompleted).length
    const pending = todos.filter((t) => !t.isCompleted).length
    return [
      { name: 'Completed', value: completed, color: '#4CAF50' },
      { name: 'Pending', value: pending, color: '#FF9800' },
    ].filter((item) => item.value > 0)
  }, [todos])

  const listChartData = useMemo(() => {
    return listStats.map((l) => ({
      name: l.name.length > 10 ? l.name.substring(0, 10) + '...' : l.name,
      fullName: l.name,
      todos: l.total,
      color: l.color,
    }))
  }, [listStats])

  return (
    <AppLayout title="Analytics">
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#b91c1c', marginBottom: 12 }}>{error}</div>}
      {!loading && !error && (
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
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div
              style={{
                flex: 1,
                minWidth: 160,
                backgroundColor: '#ffffff',
                borderRadius: 12,
                padding: 16,
                boxShadow:
                  '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: '#6b7280',
                  marginBottom: 4,
                }}
              >
                Total todos
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#111827',
                }}
              >
                {summary.total}
              </div>
            </div>

            <div
              style={{
                flex: 1,
                minWidth: 160,
                backgroundColor: '#ffffff',
                borderRadius: 12,
                padding: 16,
                boxShadow:
                  '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: '#6b7280',
                  marginBottom: 4,
                }}
              >
                Completed
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#16a34a',
                }}
              >
                {summary.completed}
              </div>
            </div>

            <div
              style={{
                flex: 1,
                minWidth: 160,
                backgroundColor: '#ffffff',
                borderRadius: 12,
                padding: 16,
                boxShadow:
                  '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: '#6b7280',
                  marginBottom: 4,
                }}
              >
                Pending
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#f97316',
                }}
              >
                {summary.pending}
              </div>
            </div>

            <div
              style={{
                flex: 1,
                minWidth: 160,
                backgroundColor: '#ffffff',
                borderRadius: 12,
                padding: 16,
                boxShadow:
                  '0 2px 6px rgba(15, 23, 42, 0.06), 0 1px 2px rgba(15, 23, 42, 0.03)',
              }}
            >
              <div
                style={{
                  fontSize: 13,
                  color: '#6b7280',
                  marginBottom: 4,
                }}
              >
                Completion rate
              </div>
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 700,
                  color: '#2563eb',
                }}
              >
                {summary.completionRate}%
              </div>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
              gap: 24,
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
                  fontSize: 18,
                  fontWeight: 600,
                  color: '#111827',
                  marginBottom: 16,
                }}
              >
                Todo Status Distribution
              </div>
              {statusDistribution.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {statusDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div
                  style={{
                    height: 300,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#6b7280',
                    fontSize: 14,
                  }}
                >
                  No data available
                </div>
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
                  fontSize: 18,
                  fontWeight: 600,
                  color: '#111827',
                  marginBottom: 16,
                }}
              >
                Todos by Category
              </div>
              {listChartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={listChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={80}
                      fontSize={12}
                    />
                    <YAxis fontSize={12} />
                    <Tooltip
                      formatter={(value, name, props) => [
                        value,
                        props.payload.fullName,
                      ]}
                    />
                    <Bar dataKey="todos" fill="#4A90E2" radius={[8, 8, 0, 0]}>
                      {listChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div
                  style={{
                    height: 300,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#6b7280',
                    fontSize: 14,
                  }}
                >
                  No data available
                </div>
              )}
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
                marginBottom: 8,
              }}
            >
              Todos by list
            </div>
            {listStats.length === 0 ? (
              <div style={{ fontSize: 13, color: '#6b7280' }}>
                No data available
              </div>
            ) : (
              <table
                style={{
                  width: '100%',
                  borderCollapse: 'collapse',
                  fontSize: 13,
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: '#f9fafb' }}>
                    <th
                      style={{
                        textAlign: 'left',
                        padding: '8px 10px',
                        color: '#6b7280',
                        fontWeight: 500,
                      }}
                    >
                      List
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '8px 10px',
                        color: '#6b7280',
                        fontWeight: 500,
                        width: 80,
                      }}
                    >
                      Completed
                    </th>
                    <th
                      style={{
                        textAlign: 'right',
                        padding: '8px 10px',
                        color: '#6b7280',
                        fontWeight: 500,
                        width: 80,
                      }}
                    >
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {listStats.map((l) => (
                    <tr key={l.id} style={{ borderTop: '1px solid #e5e7eb' }}>
                      <td
                        style={{
                          padding: '8px 10px',
                          color: '#111827',
                        }}
                      >
                        {l.name}
                      </td>
                      <td
                        style={{
                          padding: '8px 10px',
                          textAlign: 'right',
                          color: '#111827',
                        }}
                      >
                        {l.completed}
                      </td>
                      <td
                        style={{
                          padding: '8px 10px',
                          textAlign: 'right',
                          color: '#111827',
                        }}
                      >
                        {l.total}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}
    </AppLayout>
  )
}

export default AnalyticsPage


