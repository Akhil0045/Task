import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/Navbar'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import TasksPage from './pages/TasksPage'
import UsersPage from './pages/UsersPage'

const Spinner = () => (
  <div style={{
    minHeight: '100vh', display: 'flex', alignItems: 'center',
    justifyContent: 'center', color: 'var(--ink-muted)', gap: '12px',
  }}>
    <span className="spin" style={{ fontSize: '22px' }}>◌</span> Loading...
  </div>
)

// For logged-in routes — show spinner while checking token, then redirect if no user
function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return <Spinner />
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" replace />
  return children
}

// For /login — render immediately, redirect only after we know user is logged in
function GuestRoute({ children }) {
  const { user, loading } = useAuth()
  // While loading (token being verified), render the page as-is — don't flash spinner
  // This keeps the AuthPage mounted so tab state is preserved
  if (loading) return children
  if (user) return <Navigate to="/" replace />
  return children
}

function Layout({ children }) {
  return (
    <>
      <Navbar />
      <main>{children}</main>
    </>
  )
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login"    element={<GuestRoute><AuthPage defaultTab="login"    /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><AuthPage defaultTab="register" /></GuestRoute>} />

      <Route path="/" element={
        <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>
      } />
      <Route path="/tasks" element={
        <ProtectedRoute><Layout><TasksPage /></Layout></ProtectedRoute>
      } />
      <Route path="/users" element={
        <ProtectedRoute adminOnly><Layout><UsersPage /></Layout></ProtectedRoute>
      } />

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}