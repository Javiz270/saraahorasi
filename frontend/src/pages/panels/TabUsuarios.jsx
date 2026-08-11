import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import Avatar from '../../components/Avatar'
import styles from './Panel.module.css'

const ROLES = ['estudiante', 'bibliotecaria', 'admin']

export default function TabUsuarios() {
  const [usuarios, setUsuarios] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')
  const [guardandoId, setGuardandoId] = useState(null)

  const cargar = () => api.get('/perfiles/').then(setUsuarios).finally(() => setCargando(false))

  useEffect(() => {
    cargar()
  }, [])

  const cambiarRol = async (id, nuevo_rol) => {
    setGuardandoId(id)
    setError('')
    try {
      await api.patch(`/perfiles/${id}/rol`, { nuevo_rol })
      setUsuarios((prev) => prev.map((u) => (u.id === id ? { ...u, rol: nuevo_rol } : u)))
    } catch (err) {
      setError(err.message)
    } finally {
      setGuardandoId(null)
    }
  }

  return (
    <div>
      <h3 className={styles.sectionTitle}>Usuarios</h3>
      {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}
      {cargando && <p>Cargando…</p>}
      {!cargando && (
        <div className={`card ${styles.tableWrap}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th></th>
                <th>Nombre</th>
                <th>Matrícula</th>
                <th>Email</th>
                <th>Rol</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id}>
                  <td><Avatar nombre={u.nombre} size={28} /></td>
                  <td>{u.nombre}</td>
                  <td>{u.matricula}</td>
                  <td>{u.email}</td>
                  <td>
                    <select
                      value={u.rol}
                      disabled={guardandoId === u.id}
                      onChange={(e) => cambiarRol(u.id, e.target.value)}
                    >
                      {ROLES.map((r) => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
