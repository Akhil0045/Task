import { useState, useEffect, useCallback } from 'react'
import api from '../lib/api'
import toast from 'react-hot-toast'

// ── Tasks ──────────────────────────────────────────────────────────────────────
export function useTasks(filters = {}) {
  const [tasks, setTasks] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(false)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => { if (v) params.append(k, v) })
      const { data } = await api.get(`/tasks?${params}`)
      setTasks(data.data)
      setPagination(data.pagination)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load tasks')
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => { fetch() }, [fetch])

  const createTask = async (payload) => {
    const { data } = await api.post('/tasks', payload)
    await fetch()
    return data.data.task
  }

  const updateTask = async (id, payload) => {
    const { data } = await api.patch(`/tasks/${id}`, payload)
    await fetch()
    return data.data.task
  }

  const deleteTask = async (id) => {
    await api.delete(`/tasks/${id}`)
    await fetch()
  }

  return { tasks, pagination, loading, refetch: fetch, createTask, updateTask, deleteTask }
}

// ── Users (Admin) ──────────────────────────────────────────────────────────────
export function useUsers(page = 1) {
  const [users, setUsers] = useState([])
  const [pagination, setPagination] = useState({})
  const [loading, setLoading] = useState(false)

  const fetch = useCallback(async () => {
    setLoading(true)
    try {
      const { data } = await api.get(`/users?page=${page}&limit=10`)
      setUsers(data.data)
      setPagination(data.pagination)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [page])

  useEffect(() => { fetch() }, [fetch])

  const updateRole = async (id, role) => {
    await api.patch(`/users/${id}/role`, { role })
    await fetch()
  }

  const toggleActive = async (id) => {
    await api.patch(`/users/${id}/toggle-active`)
    await fetch()
  }

  const deleteUser = async (id) => {
    await api.delete(`/users/${id}`)
    await fetch()
  }

  return { users, pagination, loading, updateRole, toggleActive, deleteUser }
}

// ── Task Stats (Admin) ─────────────────────────────────────────────────────────
export function useTaskStats() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    api.get('/tasks/stats').then(r => setStats(r.data.data)).catch(() => {})
  }, [])

  return stats
}
