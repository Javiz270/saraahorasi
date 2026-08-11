import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const RUTA_POR_ROL = {
  estudiante: '/panel/estudiante',
  bibliotecaria: '/panel/bibliotecaria',
  admin: '/panel/admin',
}

export default function PanelRedirect() {
  const { rol, perfil, loading } = useAuth()

  if (loading) return <div className="container" style={{ padding: 80 }}>Cargando…</div>
  if (rol === 'estudiante' && !perfil?.matricula) return <Navigate to="/completar-perfil" replace />
  if (rol === 'estudiante' && !perfil?.datos_opcionales_solicitados) return <Navigate to="/completar-datos" replace />

  return <Navigate to={RUTA_POR_ROL[rol] || '/'} replace />
}
