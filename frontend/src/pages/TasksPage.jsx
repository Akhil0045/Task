import { useState } from 'react'
import { useTasks } from '../hooks'
import { useAuth } from '../context/AuthContext'
import { Button, Badge, EmptyState, SkeletonCard, Pagination } from '../components/UI'
import TaskModal from '../components/TaskModal'
import toast from 'react-hot-toast'

const LABEL = { todo: 'To Do', in_progress: 'In Progress', done: 'Done' }

function TaskCard({ task, onEdit, onDelete, isAdmin }) {
  const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.status !== 'done'

  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)',
      borderRadius: 'var(--radius)', padding: '20px', transition: 'border-color 0.18s, box-shadow 0.18s',
    }}
      onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.boxShadow = '0 0 0 1px var(--accent-glow)' }}
      onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.boxShadow = 'none' }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '12px' }}>
        <h3 style={{ fontSize: '15px', fontWeight: 700, lineHeight: 1.4, flex: 1 }}>{task.title}</h3>
        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
          <Badge value={task.status} />
          <Badge value={task.priority} />
        </div>
      </div>

      {task.description && (
        <p style={{ fontSize: '13px', color: 'var(--ink-muted)', marginTop: '8px', lineHeight: 1.5 }}>{task.description}</p>
      )}

      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center', marginTop: '14px' }}>
        {task.tags?.map(tag => (
          <span key={tag} style={{ background: 'var(--surface2)', color: 'var(--ink-muted)', padding: '2px 9px', borderRadius: '99px', fontSize: '11px', fontWeight: 500 }}>#{tag}</span>
        ))}
        {task.dueDate && (
          <span style={{ fontSize: '12px', color: isOverdue ? 'var(--red)' : 'var(--ink-dim)', marginLeft: 'auto', fontWeight: isOverdue ? 600 : 400 }}>
            {isOverdue ? '⚠ Overdue · ' : '📅 '}{new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
        {isAdmin && task.owner && (
          <span style={{ fontSize: '12px', color: 'var(--ink-dim)', marginLeft: !task.dueDate ? 'auto' : 0 }}>
            👤 {task.owner.name}
          </span>
        )}
      </div>

      <div style={{ display: 'flex', gap: '8px', marginTop: '16px', paddingTop: '14px', borderTop: '1px solid var(--border-soft)' }}>
        <Button size="sm" variant="ghost" onClick={() => onEdit(task)}>✏ Edit</Button>
        <Button size="sm" variant="danger" onClick={() => onDelete(task._id)}>🗑 Delete</Button>
      </div>
    </div>
  )
}

export default function TasksPage() {
  const { user } = useAuth()
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1, limit: 9 })
  const [modal, setModal] = useState(null) // null | 'create' | task
  const { tasks, pagination, loading, createTask, updateTask, deleteTask } = useTasks(filters)

  const setFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }))

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task permanently?')) return
    try {
      await deleteTask(id)
      toast.success('Task deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed')
    }
  }

  const handleSave = async (payload) => {
    if (modal === 'create') await createTask(payload)
    else await updateTask(modal._id, payload)
  }

  const inputStyle = {
    background: 'var(--surface2)', border: '1px solid var(--border)',
    color: 'var(--ink)', borderRadius: 'var(--radius-sm)', padding: '9px 14px',
    fontSize: '14px', fontFamily: 'var(--font)', outline: 'none',
  }

  return (
    <div className="fade-up" style={{ maxWidth: 1060, margin: '0 auto', padding: '36px 24px' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, letterSpacing: '-0.4px' }}>
            {user?.role === 'admin' ? 'All Tasks' : 'My Tasks'}
          </h1>
          {pagination?.total !== undefined && (
            <p style={{ color: 'var(--ink-muted)', fontSize: '14px', marginTop: '4px' }}>
              {pagination.total} task{pagination.total !== 1 ? 's' : ''} total
            </p>
          )}
        </div>
        <Button onClick={() => setModal('create')}>+ New Task</Button>
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: '10px', marginBottom: '22px', flexWrap: 'wrap' }}>
        <input
          style={{ ...inputStyle, width: '240px' }}
          placeholder="🔍 Search tasks..."
          value={filters.search}
          onChange={e => setFilter('search', e.target.value)}
        />
        <select style={{ ...inputStyle, cursor: 'pointer' }} value={filters.status} onChange={e => setFilter('status', e.target.value)}>
          <option value="">All Status</option>
          <option value="todo">To Do</option>
          <option value="in_progress">In Progress</option>
          <option value="done">Done</option>
        </select>
        <select style={{ ...inputStyle, cursor: 'pointer' }} value={filters.priority} onChange={e => setFilter('priority', e.target.value)}>
          <option value="">All Priority</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        {(filters.status || filters.priority || filters.search) && (
          <Button variant="ghost" size="sm" onClick={() => setFilters({ status: '', priority: '', search: '', page: 1, limit: 9 })}>
            ✕ Clear filters
          </Button>
        )}
      </div>

      {/* Tasks Grid */}
      {loading ? (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {Array(6).fill(0).map((_, i) => <SkeletonCard key={i} />)}
        </div>
      ) : tasks.length === 0 ? (
        <EmptyState
          icon="📋"
          title={filters.search || filters.status || filters.priority ? 'No matching tasks' : 'No tasks yet'}
          subtitle={filters.search || filters.status || filters.priority ? 'Try adjusting your filters' : 'Create your first task to get started'}
        />
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '16px' }}>
          {tasks.map(task => (
            <TaskCard key={task._id} task={task} onEdit={setModal} onDelete={handleDelete} isAdmin={user?.role === 'admin'} />
          ))}
        </div>
      )}

      <Pagination pagination={pagination} onPageChange={p => setFilters(f => ({ ...f, page: p }))} />

      {/* Modal */}
      {modal && (
        <TaskModal
          task={modal === 'create' ? null : modal}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </div>
  )
}
