import { useAuth } from '../context/AuthContext'
import { useTaskStats } from '../hooks'
import { Card, Badge } from '../components/UI'

function StatBox({ label, value, color = 'var(--accent)', sub }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '22px', textAlign: 'center' }}>
      <div style={{ fontSize: '34px', fontWeight: 800, color, fontVariantNumeric: 'tabular-nums' }}>{value ?? '—'}</div>
      <div style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '4px', fontWeight: 500 }}>{label}</div>
      {sub && <div style={{ fontSize: '11px', color: 'var(--ink-dim)', marginTop: '2px' }}>{sub}</div>}
    </div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const stats = useTaskStats()

  return (
    <div className="fade-up" style={{ maxWidth: 960, margin: '0 auto', padding: '36px 24px' }}>
      {/* Greeting */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.4px' }}>
          Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p style={{ color: 'var(--ink-muted)', marginTop: '6px', fontSize: '15px' }}>
          You're signed in as <Badge value={user?.role} /> — {user?.email}
        </p>
      </div>

      {/* Admin stats */}
      {user?.role === 'admin' && stats && (
        <div style={{ marginBottom: '32px' }}>
          <h2 style={{ fontSize: '13px', fontWeight: 700, color: 'var(--ink-muted)', letterSpacing: '0.8px', textTransform: 'uppercase', marginBottom: '16px' }}>
            System Overview
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '14px' }}>
            <StatBox label="Total Tasks" value={stats.total} />
            <StatBox label="Overdue" value={stats.overdue} color="var(--red)" />
            {stats.byStatus?.map(s => (
              <StatBox key={s._id} label={s._id.replace('_', ' ')} value={s.count}
                color={s._id === 'done' ? 'var(--green)' : s._id === 'in_progress' ? 'var(--amber)' : 'var(--sky)'}
              />
            ))}
          </div>
        </div>
      )}

      {/* Session info */}
      <Card>
        <h2 style={{ fontSize: '15px', fontWeight: 700, marginBottom: '18px' }}>🔐 Session Details</h2>
        <div style={{ display: 'grid', gap: '12px' }}>
          {[
            ['User ID', <code style={{ fontFamily: 'var(--mono)', fontSize: '13px', background: 'var(--surface2)', padding: '2px 8px', borderRadius: '4px' }}>{user?._id}</code>],
            ['Name', user?.name],
            ['Email', user?.email],
            ['Role', <Badge value={user?.role} />],
            ['Account Status', <Badge value={user?.isActive ? 'active' : 'inactive'} />],
            ['Member Since', user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }) : '—'],
            ['Last Login', user?.lastLogin ? new Date(user.lastLogin).toLocaleString() : '—'],
          ].map(([label, val]) => (
            <div key={label} style={{ display: 'flex', gap: '16px', alignItems: 'center', fontSize: '14px', paddingBottom: '12px', borderBottom: '1px solid var(--border-soft)' }}>
              <span style={{ color: 'var(--ink-muted)', minWidth: '130px', fontWeight: 500 }}>{label}</span>
              <span>{val}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick actions */}
      <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
        <a href="/tasks" style={quickLinkStyle}>→ Go to My Tasks</a>
        {user?.role === 'admin' && <a href="/users" style={quickLinkStyle}>→ Manage Users</a>}
        <a href="http://localhost:5000/api-docs" target="_blank" rel="noreferrer" style={quickLinkStyle}>→ API Docs (Swagger)</a>
      </div>
    </div>
  )
}

const quickLinkStyle = {
  display: 'inline-block', padding: '10px 18px', borderRadius: 'var(--radius-sm)',
  border: '1px solid var(--border)', color: 'var(--accent)', fontSize: '14px',
  fontWeight: 600, textDecoration: 'none', transition: 'all 0.18s',
}

function getGreeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
