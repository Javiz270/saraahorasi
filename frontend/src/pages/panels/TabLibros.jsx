import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import Modal from '../../components/Modal'
import MatriculaField from '../../components/MatriculaField'
import styles from './Panel.module.css'

export default function TabLibros() {
  return (
    <div>
      <CatalogoLocal />
      <AgregarDesdeGoogleBooks />
      <PrestamosActivos />
    </div>
  )
}

function CatalogoLocal() {
  const [busqueda, setBusqueda] = useState('')
  const [libros, setLibros] = useState([])
  const [cargando, setCargando] = useState(true)
  const [libroPrestar, setLibroPrestar] = useState(null)

  const cargar = () => {
    setCargando(true)
    api.get(`/libros/${busqueda ? `?busqueda=${encodeURIComponent(busqueda)}` : ''}`)
      .then(setLibros)
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    const t = setTimeout(cargar, 250)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [busqueda])

  return (
    <div>
      <h3 className={styles.sectionTitle}>Catálogo local</h3>
      <input
        placeholder="Buscar por título…"
        value={busqueda}
        onChange={(e) => setBusqueda(e.target.value)}
        style={{ marginBottom: 16, maxWidth: 320 }}
        className="field"
      />

      {cargando && <p>Cargando…</p>}
      {!cargando && libros.length === 0 && <div className={`card ${styles.emptyState}`}>No hay libros en el catálogo todavía.</div>}

      {!cargando && libros.length > 0 && (
        <div className={`card ${styles.tableWrap}`} style={{ marginBottom: 40 }}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Título</th>
                <th>Autor</th>
                <th>Copias</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {libros.map((l) => (
                <tr key={l.id}>
                  <td>{l.titulo}</td>
                  <td>{l.autor || '—'}</td>
                  <td>{l.copias_disponibles} / {l.copias_totales}</td>
                  <td>
                    <button
                      className="btn btn-primary"
                      disabled={l.copias_disponibles < 1}
                      onClick={() => setLibroPrestar(l)}
                    >
                      Prestar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {libroPrestar && (
        <PrestarModal
          libro={libroPrestar}
          onClose={() => setLibroPrestar(null)}
          onDone={() => {
            setLibroPrestar(null)
            cargar()
          }}
        />
      )}
    </div>
  )
}

function PrestarModal({ libro, onClose, onDone }) {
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
      await api.post('/libros/prestar', { libro_id: libro.id, matricula })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`Prestar "${libro.titulo}"`}>
      <form className="field" style={{ gap: 16 }} onSubmit={submit}>
        <MatriculaField matricula={matricula} onMatriculaChange={setMatricula} onEstudianteChange={setEstudiante} />
        {error && <span className="error-text">{error}</span>}
        <button className="btn btn-primary" type="submit" disabled={enviando || !estudiante}>
          {enviando ? 'Prestando…' : 'Confirmar préstamo'}
        </button>
      </form>
    </Modal>
  )
}

function AgregarDesdeGoogleBooks() {
  const [q, setQ] = useState('')
  const [resultados, setResultados] = useState([])
  const [buscando, setBuscando] = useState(false)
  const [seleccionado, setSeleccionado] = useState(null)

  const buscar = async (e) => {
    e.preventDefault()
    if (!q.trim()) return
    setBuscando(true)
    try {
      const data = await api.get(`/libros/buscar-externo?q=${encodeURIComponent(q)}`)
      setResultados(data)
    } finally {
      setBuscando(false)
    }
  }

  return (
    <div>
      <h3 className={styles.sectionTitle}>Agregar libro desde Google Books</h3>
      <form onSubmit={buscar} style={{ display: 'flex', gap: 10, marginBottom: 16, maxWidth: 420 }}>
        <input placeholder="Título o ISBN…" value={q} onChange={(e) => setQ(e.target.value)} className="field" style={{ flex: 1 }} />
        <button className="btn btn-secondary" type="submit" disabled={buscando}>
          {buscando ? 'Buscando…' : 'Buscar'}
        </button>
      </form>

      {resultados.length > 0 && (
        <div className={styles.grid} style={{ marginBottom: 40 }}>
          {resultados.map((r) => (
            <div key={r.google_books_id} className="card" style={{ padding: 16, display: 'flex', gap: 12 }}>
              {r.portada_url && <img src={r.portada_url} alt="" width={56} style={{ borderRadius: 4, flexShrink: 0 }} />}
              <div style={{ flex: 1 }}>
                <strong style={{ fontSize: '0.9rem' }}>{r.titulo}</strong>
                <p style={{ fontSize: '0.8rem', margin: '4px 0 10px' }}>{r.autor}</p>
                <button className="btn btn-secondary" onClick={() => setSeleccionado(r)}>
                  Dar de alta
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {seleccionado && (
        <AltaLibroModal
          resultado={seleccionado}
          onClose={() => setSeleccionado(null)}
          onDone={() => setSeleccionado(null)}
        />
      )}
    </div>
  )
}

function AltaLibroModal({ resultado, onClose, onDone }) {
  const [copias, setCopias] = useState(1)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError('')
    try {
      await api.post('/libros/', {
        isbn: resultado.isbn,
        google_books_id: resultado.google_books_id,
        titulo: resultado.titulo,
        autor: resultado.autor,
        portada_url: resultado.portada_url,
        copias_totales: Number(copias),
      })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`Dar de alta "${resultado.titulo}"`}>
      <form className="field" style={{ gap: 16 }} onSubmit={submit}>
        <div className="field">
          <label htmlFor="copias">Copias totales</label>
          <input id="copias" type="number" min={1} value={copias} onChange={(e) => setCopias(e.target.value)} />
        </div>
        {error && <span className="error-text">{error}</span>}
        <button className="btn btn-primary" type="submit" disabled={enviando}>
          {enviando ? 'Guardando…' : 'Agregar al catálogo'}
        </button>
      </form>
    </Modal>
  )
}

function PrestamosActivos() {
  const [prestamos, setPrestamos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [error, setError] = useState('')

  const cargar = () => api.get('/libros/prestamos/activos').then(setPrestamos).finally(() => setCargando(false))

  useEffect(() => {
    cargar()
  }, [])

  const devolver = async (id) => {
    setError('')
    try {
      await api.post(`/libros/devolver/${id}`)
      cargar()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div>
      <h3 className={styles.sectionTitle}>Préstamos activos</h3>
      {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}
      {cargando && <p>Cargando…</p>}
      {!cargando && prestamos.length === 0 && <div className={`card ${styles.emptyState}`}>No hay préstamos activos.</div>}
      {!cargando && prestamos.length > 0 && (
        <div className={`card ${styles.tableWrap}`}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Libro</th>
                <th>Estudiante</th>
                <th>Fecha límite</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {prestamos.map((p) => (
                <tr key={p.id}>
                  <td>{p.libros?.titulo}</td>
                  <td>{p.perfiles?.nombre} ({p.perfiles?.matricula})</td>
                  <td>{p.fecha_limite}</td>
                  <td>
                    <button className="btn btn-secondary" onClick={() => devolver(p.id)}>
                      Marcar devuelto
                    </button>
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
