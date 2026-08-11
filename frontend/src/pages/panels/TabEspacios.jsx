import { useEffect, useState } from 'react'
import { api } from '../../lib/api'
import Modal from '../../components/Modal'
import MatriculaField from '../../components/MatriculaField'
import styles from './Panel.module.css'

const GRUPOS = [
  { tipo: 'cubiculo', titulo: 'Cubículos' },
  { tipo: 'salon_idioma', titulo: 'Salones de idioma' },
  { tipo: 'sala_conferencia', titulo: 'Sala de conferencias' },
  { tipo: 'computadora', titulo: 'Computadoras' },
]

const IDIOMAS = ['inglés', 'francés', 'japonés', 'alemán']

const MULTI_OCUPANTE = new Set(['sala_conferencia', 'salon_idioma'])
const SIN_TOPE = new Set(['salon_idioma'])

export default function TabEspacios() {
  const [espacios, setEspacios] = useState([])
  const [seleccion, setSeleccion] = useState(null) // { espacio, modo: 'ocupar' | 'liberar' | 'multi', ocupacion? }
  const [cargando, setCargando] = useState(true)

  const cargar = () => api.get('/espacios/').then(setEspacios).finally(() => setCargando(false))

  useEffect(() => {
    cargar()
  }, [])

  const abrir = async (espacio) => {
    if (MULTI_OCUPANTE.has(espacio.tipo)) {
      setSeleccion({ espacio, modo: 'multi' })
      return
    }
    if (espacio.disponible) {
      setSeleccion({ espacio, modo: 'ocupar' })
      return
    }
    try {
      const ocupaciones = await api.get(`/espacios/${espacio.id}/ocupaciones-activas`)
      setSeleccion({ espacio, modo: 'liberar', ocupacion: ocupaciones[0] ?? null })
    } catch {
      setSeleccion({ espacio, modo: 'liberar', ocupacion: null })
    }
  }

  const cerrar = () => setSeleccion(null)

  return (
    <div>
      {cargando && <p>Cargando espacios…</p>}

      {GRUPOS.map((grupo) => {
        const items = espacios.filter((e) => e.tipo === grupo.tipo)
        if (items.length === 0) return null
        return (
          <div key={grupo.tipo}>
            <h3 className={styles.sectionTitle}>{grupo.titulo}</h3>
            <div className={styles.grid}>
              {items.map((e) => (
                <div key={e.id} className={`card ${styles.espacioCard}`} onClick={() => abrir(e)}>
                  <strong>{e.nombre}</strong>
                  {SIN_TOPE.has(grupo.tipo) ? (
                    <span className={`tag ${e.ocupados > 0 ? 'tag-ocupado' : 'tag-disponible'}`}>
                      {e.ocupados > 0 ? `${e.ocupados} estudiante${e.ocupados === 1 ? '' : 's'}` : 'Vacío'}
                    </span>
                  ) : grupo.tipo === 'sala_conferencia' ? (
                    <span className={`tag ${e.libres > 0 ? 'tag-disponible' : 'tag-ocupado'}`}>
                      {e.libres} libres
                    </span>
                  ) : (
                    <span className={`tag ${e.disponible ? 'tag-disponible' : 'tag-ocupado'}`}>
                      {e.disponible ? 'Disponible' : 'Ocupado'}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      })}

      {seleccion?.modo === 'ocupar' && (
        <Modal open onClose={cerrar} title={`Ocupar ${seleccion.espacio.nombre}`}>
          <OcuparModal espacio={seleccion.espacio} onClose={cerrar} onDone={() => { cerrar(); cargar() }} />
        </Modal>
      )}
      {seleccion?.modo === 'liberar' && (
        <LiberarModal espacio={seleccion.espacio} ocupacion={seleccion.ocupacion} onClose={cerrar} onDone={() => { cerrar(); cargar() }} />
      )}
      {seleccion?.modo === 'multi' && (
        <EspacioMultiModal espacio={seleccion.espacio} onClose={cerrar} onCambio={cargar} />
      )}
    </div>
  )
}

function OcuparModal({ espacio, onClose, onDone }) {
  const [matricula, setMatricula] = useState('')
  const [estudiante, setEstudiante] = useState(null)
  const [servicio, setServicio] = useState('')
  const [idioma, setIdioma] = useState('')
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
      await api.post('/espacios/ocupar', {
        espacio_id: espacio.id,
        matricula,
        servicio: servicio || null,
        idioma: idioma || null,
      })
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <form className="field" style={{ gap: 16 }} onSubmit={submit}>
      <MatriculaField matricula={matricula} onMatriculaChange={setMatricula} onEstudianteChange={setEstudiante} />

      <div className="field">
        <label htmlFor="servicio">Servicio</label>
        <input id="servicio" value={servicio} onChange={(e) => setServicio(e.target.value)} placeholder="Ej. Estudio en grupo" />
      </div>

      <div className="field">
        <label htmlFor="idioma">Idioma (opcional)</label>
        <select id="idioma" value={idioma} onChange={(e) => setIdioma(e.target.value)}>
          <option value="">—</option>
          {IDIOMAS.map((i) => (
            <option key={i} value={i}>{i}</option>
          ))}
        </select>
      </div>

      {error && <span className="error-text">{error}</span>}

      <div style={{ display: 'flex', gap: 10 }}>
        {onClose && (
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Cancelar
          </button>
        )}
        <button className="btn btn-primary" type="submit" disabled={enviando || !estudiante}>
          {enviando ? 'Ocupando…' : 'Ocupar espacio'}
        </button>
      </div>
    </form>
  )
}

function LiberarModal({ espacio, ocupacion, onClose, onDone }) {
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const liberar = async () => {
    setEnviando(true)
    setError('')
    try {
      await api.post(`/espacios/liberar/${ocupacion.id}`)
      onDone()
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Modal open onClose={onClose} title={`Liberar ${espacio.nombre}`}>
      {ocupacion ? (
        <>
          <p style={{ marginBottom: 20 }}>
            Ocupado por <strong>{ocupacion.perfiles?.nombre}</strong> ({ocupacion.perfiles?.matricula})
            {ocupacion.servicio ? ` — ${ocupacion.servicio}` : ''}
          </p>
          {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}
          <button className="btn btn-danger" onClick={liberar} disabled={enviando}>
            {enviando ? 'Liberando…' : 'Liberar espacio'}
          </button>
        </>
      ) : (
        <p>No se encontró la ocupación activa de este espacio.</p>
      )}
    </Modal>
  )
}

function EspacioMultiModal({ espacio, onClose, onCambio }) {
  const [ocupantes, setOcupantes] = useState([])
  const [cargando, setCargando] = useState(true)
  const [vista, setVista] = useState('lista') // 'lista' | 'agregar'
  const [error, setError] = useState('')

  const sinTope = SIN_TOPE.has(espacio.tipo)

  const cargar = () => {
    setCargando(true)
    api
      .get(`/espacios/${espacio.id}/ocupaciones-activas`)
      .then(setOcupantes)
      .finally(() => setCargando(false))
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const libres = espacio.capacidad - ocupantes.length
  const puedeAgregar = sinTope || libres > 0

  const liberar = async (ocupacionId) => {
    setError('')
    try {
      await api.post(`/espacios/liberar/${ocupacionId}`)
      cargar()
      onCambio()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <Modal open onClose={onClose} title={espacio.nombre}>
      {vista === 'lista' ? (
        <div>
          <p style={{ marginBottom: 16 }}>
            {sinTope ? (
              <>
                <strong>{ocupantes.length}</strong> estudiante{ocupantes.length === 1 ? '' : 's'} practicando ahora
              </>
            ) : (
              <>
                <strong>{libres}</strong> de {espacio.capacidad} lugares libres
              </>
            )}
          </p>

          {error && <p className="error-text" style={{ marginBottom: 12 }}>{error}</p>}
          {cargando && <p>Cargando…</p>}

          {!cargando && ocupantes.length === 0 && (
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 16 }}>
              {sinTope ? 'Nadie está practicando aquí ahora.' : 'Nadie está usando la sala ahora.'}
            </p>
          )}

          {!cargando && ocupantes.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
              {ocupantes.map((o) => (
                <div
                  key={o.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '10px 12px',
                    background: 'var(--color-accent-soft)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.9rem' }}>{o.perfiles?.nombre}</strong>
                    <div style={{ fontSize: '0.78rem', color: 'var(--color-text-muted)' }}>
                      {o.perfiles?.matricula}{o.servicio ? ` — ${o.servicio}` : ''}
                    </div>
                  </div>
                  <button className="btn btn-secondary" onClick={() => liberar(o.id)}>
                    Liberar
                  </button>
                </div>
              ))}
            </div>
          )}

          <button className="btn btn-primary" disabled={!puedeAgregar} onClick={() => setVista('agregar')}>
            Agregar ocupante
          </button>
        </div>
      ) : (
        <OcuparModal
          espacio={espacio}
          onClose={() => setVista('lista')}
          onDone={() => {
            setVista('lista')
            cargar()
            onCambio()
          }}
        />
      )}
    </Modal>
  )
}
