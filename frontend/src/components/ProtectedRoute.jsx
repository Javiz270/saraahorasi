import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ roles, children }) {
  const { session, rol, loading } = useAuth()

  if (loading) return <div className="container" style={{ padding: 80 }}>Cargando…</div>
  if (!session) return <Navigate to="/login" replace />
  if (roles && !roles.includes(rol)) return <Navigate to="/panel" replace />

  return children
}
