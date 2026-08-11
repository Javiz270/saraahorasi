import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import styles from './Panel.module.css'

const ETIQUETAS = {
  espacio: 'Espacio',
  area_comun: 'Área común',
  libro: 'Libro',
}

export default function TabBitacora() {
  const [eventos, setEventos] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    api.get('/bitacora/hoy').then(setEventos).finally(() => setCargando(false))
  }, [])

  return (
    <div>
      <h3 className={styles.sectionTitle}>Bitácora de hoy</h3>
      {cargando && <p>Cargando…</p>}
      {!cargando && eventos.length === 0 && <div className={`card ${styles.emptyState}`}>Todavía no ha pasado nada hoy.</div>}
      {!cargando && eventos.length > 0 && (
        <div className={`card ${styles.tableWrap}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Tipo</th>
                <th>Matrícula</th>
                <th>Nombre</th>
                <th>Detalle</th>
                <th>Hora</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {eventos.map((e) => (
                <tr key={`${e.tipo_evento}-${e.id}`}>
                  <td>{ETIQUETAS[e.tipo_evento] || e.tipo_evento}</td>
                  <td>{e.matricula}</td>
                  <td>{e.nombre}</td>
                  <td>{e.detalle}</td>
                  <td>{new Date(e.hora).toLocaleTimeString()}</td>
                  <td>{e.hora_fin ? 'Cerrado' : 'En curso'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
