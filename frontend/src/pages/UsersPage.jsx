import { useState } from 'react'
import { useUsers } from '../hooks'
import { Button, Badge, Pagination, EmptyState } from '../components/UI'
import toast from 'react-hot-toast'

export default function UsersPage() {
  const [page, setPage] = useState(1)
  const { users, pagination, loading, updateRole, toggleActive, deleteUser } = useUsers(page)

  const handleRole = async (id, current) => {
    const next = current === 'admin' ? 'user' : 'admin'
    try {
      await updateRole(id, next)
      toast.success(`Role changed to ${next}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update role')
    }
  }

  const handleToggle = async (id, isActive) => {
    try {
      await toggleActive(id)
      toast.success(isActive ? 'User deactivated' : 'User activated')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed')
    }
  }

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Permanently delete "${name}"? This cannot be undone.`)) return
    try {
      await deleteUser(id)
      toast.success('User deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  const th = { padding: '10px 16px', color: 'var(--ink-muted)', fontWeight: 700, fontSize: '11px', textTransform: 'uppercase', letterSpacing: '0.6px', textAlign: 'left', whiteSpace: 'nowrap' }
  const td = { padding: '14px 16px', fontSize: '14px', borderTop: '1px solid var(--border-soft)', verticalAlign: 'middle' }

  return (
    <div className="fade-up" style={{ maxWidth: 1060, margin: '0 auto', padding: '36px 24px' }}>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.4px' }}>User Management</h1>
        {pagination?.total !== undefined && (
          <p style={{ color: 'var(--ink-muted)', fontSize: '14px', marginTop: '4px' }}>
            {pagination.total} registered user{pagination.total !== 1 ? 's' : ''}
          </p>
        )}
      </div>

      {loading ? (
        <div style={{ color: 'var(--ink-muted)', textAlign: 'center', padding: '60px' }}>
          <span className="spin" style={{ fontSize: '24px', display: 'block', marginBottom: '10px' }}>◌</span>
          Loading users...
        </div>
      ) : users.length === 0 ? (
        <EmptyState icon="👥" title="No users found" subtitle="Users will appear here after registration" />
      ) : (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--surface2)' }}>
                  <th style={th}>User</th>
                  <th style={th}>Role</th>
                  <th style={th}>Status</th>
                  <th style={th}>Last Login</th>
                  <th style={th}>Joined</th>
                  <th style={{ ...th, textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u._id} style={{ transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={td}>
                      <div style={{ fontWeight: 600 }}>{u.name}</div>
                      <div style={{ fontSize: '12px', color: 'var(--ink-muted)', marginTop: '2px' }}>{u.email}</div>
                    </td>
                    <td style={td}><Badge value={u.role} /></td>
                    <td style={td}>
                      <span style={{ color: u.isActive ? 'var(--green)' : 'var(--red)', fontWeight: 600, fontSize: '13px' }}>
                        {u.isActive ? '● Active' : '○ Inactive'}
                      </span>
                    </td>
                    <td style={{ ...td, color: 'var(--ink-muted)', fontFamily: 'var(--mono)', fontSize: '12px' }}>
                      {u.lastLogin ? new Date(u.lastLogin).toLocaleDateString() : '—'}
                    </td>
                    <td style={{ ...td, color: 'var(--ink-muted)', fontFamily: 'var(--mono)', fontSize: '12px' }}>
                      {new Date(u.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ ...td, textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                        <Button size="sm" variant="ghost" onClick={() => handleRole(u._id, u.role)}>
                          {u.role === 'admin' ? '↓ Demote' : '↑ Promote'}
                        </Button>
                        <Button size="sm" variant={u.isActive ? 'ghost' : 'success'} onClick={() => handleToggle(u._id, u.isActive)}>
                          {u.isActive ? 'Deactivate' : 'Activate'}
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleDelete(u._id, u.name)}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={setPage} />
    </div>
  )
}
