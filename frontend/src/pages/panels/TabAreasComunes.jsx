import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import Modal from '../../components/Modal'
import MatriculaField from '../../components/MatriculaField'
import styles from './Panel.module.css'

const CAPACIDAD_AREA_COMUN = 50 // debe coincidir con CAPACIDAD_AREA_COMUN en el backend

export default function TabAreasComunes() {
  const [dentro, setDentro] = useState([])
  const [cargando, setCargando] = useState(true)
  const [modalAbierto, setModalAbierto] = useState(false)
  const [salidaError, setSalidaError] = useState('')

  const cargar = () => api.get('/areas-comunes/dentro').then(setDentro).finally(() => setCargando(false))

  useEffect(() => {
    cargar()
  }, [])

  const marcarSalida = async (registroId) => {
    setSalidaError('')
    try {
      await api.post(`/areas-comunes/salir/${registroId}`)
      cargar()
    } catch (err) {
      setSalidaError(err.message)
    }
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div>
          <h3 className={styles.sectionTitle} style={{ marginBottom: 4 }}>Estudiantes dentro ahora</h3>
          <p style={{ fontSize: '0.85rem' }}>
            {Math.max(CAPACIDAD_AREA_COMUN - dentro.length, 0)} de {CAPACIDAD_AREA_COMUN} lugares libres
          </p>
        </div>
        <button className="btn btn-primary" disabled={dentro.length >= CAPACIDAD_AREA_COMUN} onClick={() => setModalAbierto(true)}>
          Registrar entrada
        </button>
      </div>

      {salidaError && <p className="error-text" style={{ marginBottom: 12 }}>{salidaError}</p>}

      {cargando && <p>Cargando…</p>}

      {!cargando && dentro.length === 0 && <div className={`card ${styles.emptyState}`}>Nadie está en áreas comunes ahora.</div>}

      {!cargando && dentro.length > 0 && (
        <div className={`card ${styles.tableWrap}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Matrícula</th>
                <th>Nombre</th>
                <th>Carrera</th>
                <th>Entrada</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {dentro.map((d) => (
                <tr key={d.id}>
                  <td>{d.perfiles?.matricula}</td>
                  <td>{d.perfiles?.nombre}</td>
                  <td>{d.perfiles?.carrera || '—'}</td>
                  <td>{new Date(d.hora_entrada).toLocaleTimeString()}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => marcarSalida(d.id)}>
                      Marcar salida
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modalAbierto && (
        <EntrarModal
          onClose={() => setModalAbierto(false)}
          onDone={() => {
            setModalAbierto(false)
            cargar()
          }}
        />
      )}
    </div>
  )
}

function EntrarModal({ onClose, onDone }) {
  const [matricula, setMatricula] = useState('')
  const [estudiante, setEstudiante] = useState(null)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (!estudiante) {
      setError('Busca primero una matrícula válida.')
      return
    }
    setEnviando(true)
    setError('')
    try {
      await api.post('/areas-comunes/entrar', { matricula })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal open onClose={onClose} title="Registrar entrada a áreas comunes">
      <form className="field" style={{ gap: 16 }} onSubmit={submit}>
        <MatriculaField matricula={matricula} onMatriculaChange={setMatricula} onEstudianteChange={setEstudiante} />
        {error && <span className="error-text">{error}</span>}
        <button className="btn btn-primary" type="submit" disabled={enviando || !estudiante}>
          {enviando ? 'Registrando…' : 'Registrar entrada'}
        </button>
      </form>
    </Modal>
  )
}
