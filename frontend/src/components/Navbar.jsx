import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = async () => {
    await logout()
    toast.success('Signed out')
    navigate('/login')
  }

  const linkStyle = ({ isActive }) => ({
    color: isActive ? 'var(--ink)' : 'var(--ink-muted)',
    fontWeight: isActive ? 600 : 400,
    background: isActive ? 'var(--surface2)' : 'transparent',
    padding: '7px 14px',
    borderRadius: 'var(--radius-sm)',
    fontSize: '14px',
    textDecoration: 'none',
    transition: 'all 0.18s',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
  })

  return (
    <nav style={{
      background: 'var(--bg2)',
      borderBottom: '1px solid var(--border-soft)',
      padding: '0 32px',
      display: 'flex',
      alignItems: 'center',
      height: '62px',
      gap: '4px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      backdropFilter: 'blur(12px)',
    }}>
      {/* Brand */}
      <div style={{ fontWeight: 800, fontSize: '17px', color: 'var(--accent)', marginRight: '20px', letterSpacing: '-0.3px' }}>
        ◈ TaskManager
      </div>

      {/* Nav Links */}
      <NavLink to="/" end style={linkStyle}>⊞ Dashboard</NavLink>
      <NavLink to="/tasks" style={linkStyle}>✓ Tasks</NavLink>
      {user?.role === 'admin' && (
        <NavLink to="/users" style={linkStyle}>👥 Users</NavLink>
      )}

      {/* Right side */}
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '14px' }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '14px', fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: '11px', color: user?.role === 'admin' ? '#a78bfa' : 'var(--ink-muted)', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: 700 }}>
            {user?.role}
          </div>
        </div>
        <div style={{
          width: 36, height: 36, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--accent), #a78bfa)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontWeight: 800, fontSize: '15px', color: '#fff', flexShrink: 0,
        }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <button onClick={handleLogout} style={{
          background: 'var(--surface2)', border: '1px solid var(--border)',
          color: 'var(--ink-muted)', borderRadius: 'var(--radius-sm)',
          padding: '7px 14px', fontSize: '13px', cursor: 'pointer', fontFamily: 'var(--font)',
          fontWeight: 600, transition: 'all 0.18s',
        }}
          onMouseEnter={e => { e.target.style.color = 'var(--red)'; e.target.style.borderColor = '#5a2020' }}
          onMouseLeave={e => { e.target.style.color = 'var(--ink-muted)'; e.target.style.borderColor = 'var(--border)' }}
        >
          Sign out
        </button>
      </div>
    </nav>
  )
}
