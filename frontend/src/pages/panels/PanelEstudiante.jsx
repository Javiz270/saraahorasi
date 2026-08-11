import { useEffect, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../lib/api'
import { supabase } from '../../lib/supabaseClient'
import styles from './Panel.module.css'

export default function PanelEstudiante() {
  const { user, perfil } = useAuth()
  const [historial, setHistorial] = useState(null)
  const [ocupaciones, setOcupaciones] = useState([])
  const [areasComunes, setAreasComunes] = useState([])
  const [prestamos, setPrestamos] = useState([])

  useEffect(() => {
    if (!user) return

    api.get(`/perfiles/historial/${user.id}`).then(setHistorial)

    supabase
      .from('ocupaciones')
      .select('*, espacios(nombre, tipo)')
      .eq('estudiante_id', user.id)
      .order('hora_inicio', { ascending: false })
      .then(({ data }) => setOcupaciones(data ?? []))

    supabase
      .from('areas_comunes_uso')
      .select('*')
      .eq('estudiante_id', user.id)
      .order('hora_entrada', { ascending: false })
      .then(({ data }) => setAreasComunes(data ?? []))

    supabase
      .from('prestamos')
      .select('*, libros(titulo)')
      .eq('estudiante_id', user.id)
      .order('fecha_prestamo', { ascending: false })
      .then(({ data }) => setPrestamos(data ?? []))
  }, [user])

  return (
    <div>
      <div className={styles.header}>
        <div className="container">
          <h1 className={styles.title}>Mi historial</h1>
          <p className={styles.subtitle}>
            {perfil?.nombre} · Matrícula {perfil?.matricula}
          </p>
        </div>
      </div>

      <div className={`container ${styles.body}`}>
        <div className={styles.statRow}>
          {[
            ['Cubículos/espacios usados', historial?.veces_espacios],
            ['Veces en áreas comunes', historial?.veces_areas_comunes],
            ['Libros prestados activos', historial?.libros_activos],
            ['Libros devueltos', historial?.libros_devueltos],
            ['Libros atrasados', historial?.libros_atrasados],
          ].map(([label, valor]) => (
            <div key={label} className={`card ${styles.statCard}`}>
              <div className={styles.statNumber}>{valor ?? '—'}</div>
              <div className={styles.statLabel}>{label}</div>
            </div>
          ))}
        </div>

        <h3 className={styles.sectionTitle}>Espacios que he usado</h3>
        <ListaOTabla
          items={ocupaciones}
          vacio="Todavía no has usado ningún espacio."
          columnas={['Espacio', 'Inicio', 'Fin']}
          fila={(o) => [o.espacios?.nombre, formatearHora(o.hora_inicio), o.hora_fin ? formatearHora(o.hora_fin) : 'En curso']}
        />

        <h3 className={styles.sectionTitle}>Áreas comunes</h3>
        <ListaOTabla
          items={areasComunes}
          vacio="Todavía no has usado áreas comunes."
          columnas={['Entrada', 'Salida']}
          fila={(a) => [formatearHora(a.hora_entrada), a.hora_salida ? formatearHora(a.hora_salida) : 'Dentro']}
        />

        <h3 className={styles.sectionTitle}>Libros</h3>
        <ListaOTabla
          items={prestamos}
          vacio="Todavía no has pedido libros prestados."
          columnas={['Libro', 'Prestado', 'Límite', 'Estado']}
          fila={(p) => [p.libros?.titulo, p.fecha_prestamo, p.fecha_limite, p.estado]}
        />
      </div>
    </div>
  )
}

function formatearHora(iso) {
  return new Date(iso).toLocaleString()
}

function ListaOTabla({ items, vacio, columnas, fila }) {
  if (items.length === 0) return <div className={`card ${styles.emptyState}`} style={{ marginBottom: 40 }}>{vacio}</div>

  return (
    <div className={`card ${styles.tableWrap}`} style={{ marginBottom: 40 }}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columnas.map((c) => <th key={c}>{c}</th>)}
          </tr>
        </thead>
        <tbody>
          {items.map((item, i) => (
            <tr key={item.id ?? i}>
              {fila(item).map((valor, j) => <td key={j}>{valor}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
