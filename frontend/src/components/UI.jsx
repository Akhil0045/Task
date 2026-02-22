import { useState } from 'react'

// ── Button ─────────────────────────────────────────────────────────────────────
export function Button({ children, variant = 'primary', size = 'md', loading, className = '', ...props }) {
  const base = {
    display: 'inline-flex', alignItems: 'center', gap: '7px',
    fontFamily: 'var(--font)', fontWeight: 600, cursor: 'pointer',
    border: 'none', borderRadius: 'var(--radius-sm)', transition: 'all 0.18s',
    whiteSpace: 'nowrap',
  }
  const sizes = {
    sm: { padding: '6px 14px', fontSize: '13px' },
    md: { padding: '10px 20px', fontSize: '14px' },
    lg: { padding: '13px 28px', fontSize: '15px' },
  }
  const variants = {
    primary: { background: 'var(--accent)', color: '#fff' },
    ghost:   { background: 'transparent', color: 'var(--ink-muted)', border: '1px solid var(--border)' },
    danger:  { background: '#3d1515', color: 'var(--red)', border: '1px solid #5a2020' },
    success: { background: '#0f3020', color: 'var(--green)', border: '1px solid #1a5035' },
  }
  return (
    <button
      style={{ ...base, ...sizes[size], ...variants[variant], opacity: (loading || props.disabled) ? 0.6 : 1 }}
      disabled={loading || props.disabled}
      className={className}
      {...props}
    >
      {loading ? <span className="spin">◌</span> : null}
      {children}
    </button>
  )
}

// ── Input ─────────────────────────────────────────────────────────────────────
export function Input({ label, error, className = '', ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label style={{ fontSize: '13px', color: 'var(--ink-muted)', fontWeight: 500 }}>{label}</label>}
      <input
        style={{
          background: 'var(--surface2)', border: `1px solid ${error ? 'var(--red)' : 'var(--border)'}`,
          color: 'var(--ink)', borderRadius: 'var(--radius-sm)', padding: '10px 14px',
          fontSize: '14px', fontFamily: 'var(--font)', outline: 'none', width: '100%',
          transition: 'border-color 0.18s',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = error ? 'var(--red)' : 'var(--border)'}
        {...props}
      />
      {error && <span style={{ fontSize: '12px', color: 'var(--red)' }}>{error}</span>}
    </div>
  )
}

// ── Select ────────────────────────────────────────────────────────────────────
export function Select({ label, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label style={{ fontSize: '13px', color: 'var(--ink-muted)', fontWeight: 500 }}>{label}</label>}
      <select
        style={{
          background: 'var(--surface2)', border: '1px solid var(--border)',
          color: 'var(--ink)', borderRadius: 'var(--radius-sm)', padding: '10px 14px',
          fontSize: '14px', fontFamily: 'var(--font)', outline: 'none', width: '100%', cursor: 'pointer',
        }}
        {...props}
      >
        {children}
      </select>
    </div>
  )
}

// ── Textarea ──────────────────────────────────────────────────────────────────
export function Textarea({ label, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      {label && <label style={{ fontSize: '13px', color: 'var(--ink-muted)', fontWeight: 500 }}>{label}</label>}
      <textarea
        style={{
          background: 'var(--surface2)', border: '1px solid var(--border)',
          color: 'var(--ink)', borderRadius: 'var(--radius-sm)', padding: '10px 14px',
          fontSize: '14px', fontFamily: 'var(--font)', outline: 'none', width: '100%',
          resize: 'vertical', minHeight: '90px',
        }}
        onFocus={e => e.target.style.borderColor = 'var(--accent)'}
        onBlur={e => e.target.style.borderColor = 'var(--border)'}
        {...props}
      />
    </div>
  )
}

// ── Badge ─────────────────────────────────────────────────────────────────────
const badgeMap = {
  todo:        { bg: '#1a2744', color: 'var(--sky)' },
  in_progress: { bg: '#2a1f0a', color: 'var(--amber)' },
  done:        { bg: '#0a2a1a', color: 'var(--green)' },
  low:         { bg: '#1a2744', color: 'var(--sky)' },
  medium:      { bg: '#2a1f0a', color: 'var(--amber)' },
  high:        { bg: '#2a1010', color: 'var(--red)' },
  admin:       { bg: '#1e1040', color: '#a78bfa' },
  user:        { bg: '#1a1a2e', color: 'var(--ink-muted)' },
  active:      { bg: '#0a2a1a', color: 'var(--green)' },
  inactive:    { bg: '#2a1010', color: 'var(--red)' },
}

export function Badge({ value }) {
  const style = badgeMap[value] || { bg: 'var(--surface2)', color: 'var(--ink-muted)' }
  return (
    <span style={{
      background: style.bg, color: style.color,
      padding: '3px 10px', borderRadius: '99px',
      fontSize: '11px', fontWeight: 700, letterSpacing: '0.4px', textTransform: 'uppercase',
      display: 'inline-block',
    }}>
      {value?.replace('_', ' ')}
    </span>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, width = 500 }) {
  return (
    <div
      style={{
        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, padding: '20px',
      }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="fade-up" style={{
        background: 'var(--surface)', border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)', padding: '28px', width: '100%', maxWidth: width,
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '22px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 700 }}>{title}</h2>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--ink-muted)', fontSize: '22px', cursor: 'pointer', lineHeight: 1, padding: '2px 6px', borderRadius: '4px' }}>×</button>
        </div>
        {children}
      </div>
    </div>
  )
}

// ── Card ──────────────────────────────────────────────────────────────────────
export function Card({ children, style = {}, className = '' }) {
  return (
    <div className={className} style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '24px', ...style,
    }}>
      {children}
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon, title, subtitle }) {
  return (
    <div style={{ textAlign: 'center', padding: '64px 20px', color: 'var(--ink-muted)' }}>
      <div style={{ fontSize: '44px', marginBottom: '14px', opacity: 0.5 }}>{icon}</div>
      <div style={{ fontWeight: 700, fontSize: '16px', color: 'var(--ink)', marginBottom: '6px' }}>{title}</div>
      <div style={{ fontSize: '14px' }}>{subtitle}</div>
    </div>
  )
}

// ── Skeleton ──────────────────────────────────────────────────────────────────
export function SkeletonCard() {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius)', padding: '20px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
      <div className="skeleton" style={{ height: 18, width: '60%' }} />
      <div className="skeleton" style={{ height: 14, width: '90%' }} />
      <div className="skeleton" style={{ height: 14, width: '75%' }} />
      <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
        <div className="skeleton" style={{ height: 22, width: 70, borderRadius: '99px' }} />
        <div className="skeleton" style={{ height: 22, width: 60, borderRadius: '99px' }} />
      </div>
    </div>
  )
}

// ── Pagination ────────────────────────────────────────────────────────────────
export function Pagination({ pagination, onPageChange }) {
  if (!pagination || pagination.totalPages <= 1) return null
  return (
    <div style={{ display: 'flex', gap: '8px', alignItems: 'center', justifyContent: 'center', marginTop: '28px' }}>
      <Button variant="ghost" size="sm" disabled={!pagination.hasPrevPage} onClick={() => onPageChange(pagination.page - 1)}>← Prev</Button>
      <span style={{ color: 'var(--ink-muted)', fontSize: '14px', padding: '0 8px' }}>
        Page {pagination.page} of {pagination.totalPages}
      </span>
      <Button variant="ghost" size="sm" disabled={!pagination.hasNextPage} onClick={() => onPageChange(pagination.page + 1)}>Next →</Button>
    </div>
  )
}
