import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Button, Input } from '../components/UI'
import toast from 'react-hot-toast'

export default function AuthPage({ defaultTab = 'login' }) {
  const [tab, setTab] = useState(defaultTab)
  const [form, setForm] = useState({ name: '', email: '', password: '', passwordConfirm: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)
  const { login, register } = useAuth()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }))

  const validate = () => {
    const e = {}
    if (tab === 'register') {
      if (!form.name.trim()) e.name = 'Name is required'
      if (form.password.length < 8) e.password = 'Minimum 8 characters'
      else if (!/(?=.*[A-Z])(?=.*\d)/.test(form.password)) e.password = 'Must include uppercase & number'
      if (form.password !== form.passwordConfirm) e.passwordConfirm = 'Passwords do not match'
    }
    if (!form.email) e.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Enter a valid email'
    if (!form.password) e.password = 'Password is required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)
    try {
      if (tab === 'login') {
        await login(form.email, form.password)
        toast.success('Welcome back!')
      } else {
        await register({
          name: form.name,
          email: form.email,
          password: form.password,
          passwordConfirm: form.passwordConfirm,
        })
        toast.success('Account created!')
      }
      navigate('/', { replace: true })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  const switchTab = (t) => {
    setTab(t)
    setErrors({})
    setForm({ name: '', email: '', password: '', passwordConfirm: '' })
    navigate(t === 'login' ? '/login' : '/register', { replace: true })
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      background: 'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(124,111,247,0.18) 0%, transparent 70%), var(--bg)',
    }}>
      <div className="fade-up" style={{ width: '100%', maxWidth: '420px' }}>

        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ fontSize: '42px', marginBottom: '10px' }}>◈</div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: 'var(--accent)', letterSpacing: '-0.5px' }}>
            TaskManager
          </h1>
          <p style={{ color: 'var(--ink-muted)', fontSize: '14px', marginTop: '6px' }}>
            Collaborate. Ship. Repeat.
          </p>
        </div>

        {/* Card */}
        <div style={{
          background: 'var(--surface)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)',
          padding: '32px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        }}>

          {/* Tab switcher — lives OUTSIDE the form */}
          <div style={{
            display: 'flex',
            background: 'var(--surface2)',
            borderRadius: '10px',
            padding: '4px',
            marginBottom: '26px',
          }}>
            {[
              { key: 'login',    label: 'Sign In' },
              { key: 'register', label: 'Create Account' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => switchTab(key)}
                style={{
                  flex: 1,
                  padding: '9px',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontFamily: 'var(--font)',
                  fontWeight: 600,
                  fontSize: '14px',
                  transition: 'all 0.2s',
                  background: tab === key ? 'var(--accent)' : 'transparent',
                  color: tab === key ? '#fff' : 'var(--ink-muted)',
                }}
              >
                {label}
              </button>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {tab === 'register' && (
              <Input
                label="Full Name"
                value={form.name}
                onChange={set('name')}
                placeholder="Jane Doe"
                error={errors.name}
              />
            )}
            <Input
              label="Email"
              type="email"
              value={form.email}
              onChange={set('email')}
              placeholder="you@example.com"
              error={errors.email}
            />
            <Input
              label="Password"
              type="password"
              value={form.password}
              onChange={set('password')}
              placeholder={tab === 'register' ? 'Min 8 chars, 1 uppercase, 1 number' : '••••••••'}
              error={errors.password}
            />
            {tab === 'register' && (
              <>
                <Input
                  label="Confirm Password"
                  type="password"
                  value={form.passwordConfirm}
                  onChange={set('passwordConfirm')}
                  placeholder="••••••••"
                  error={errors.passwordConfirm}
                />
                <p style={{ fontSize: '12px', color: 'var(--ink-muted)', lineHeight: 1.6 }}>
                  Password must be ≥8 chars, include 1 uppercase letter and 1 number.
                </p>
              </>
            )}
            <Button
              type="submit"
              loading={loading}
              style={{ width: '100%', justifyContent: 'center', marginTop: '4px', padding: '13px' }}
            >
              {tab === 'login' ? '→  Sign In' : '✓  Create Account'}
            </Button>
          </form>
        </div>

        <p style={{ textAlign: 'center', color: 'var(--ink-dim)', fontSize: '12px', marginTop: '20px' }}>
          Protected by JWT · bcrypt · Rate limiting
        </p>
      </div>
    </div>
  )
}