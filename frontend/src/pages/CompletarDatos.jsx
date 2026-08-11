import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../lib/supabaseClient'
import styles from './Auth.module.css'

const IDIOMAS = ['inglés', 'francés', 'japonés', 'alemán']

const CARRERAS = [
  'Capital Humano',
  'Mercadotecnia',
  'Diseño Digital',
  'Ciencia de Datos',
  'Mecatrónica',
  'Lengua Inglesa',
  'Desarrollo de Software Multiplataforma',
]

export default function CompletarDatos() {
  const { user, refreshPerfil } = useAuth()
  const { t } = useLanguage()
  const [carrera, setCarrera] = useState('')
  const [grado, setGrado] = useState('')
  const [grupo, setGrupo] = useState('')
  const [idioma, setIdioma] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const guardar = async (datos) => {
    setLoading(true)
    setError('')
    const { error } = await supabase
      .from('perfiles')
      .update({ ...datos, datos_opcionales_solicitados: true })
      .eq('id', user.id)
    setLoading(false)

    if (error) {
      setError(error.message)
      return
    }

    await refreshPerfil()
    navigate('/panel')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    guardar({
      carrera: carrera || null,
      grado: grado || null,
      grupo: grupo || null,
      idioma: idioma || null,
    })
  }

  const omitir = () => guardar({})

  return (
    <div className={styles.wrap}>
      <div className={`card ${styles.card}`}>
        <h1 className={styles.title}>{t('completarDatos.title')}</h1>
        <p className={styles.subtitle}>{t('completarDatos.subtitle')}</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="carrera">{t('completarDatos.carrera')}</label>
            <select id="carrera" value={carrera} onChange={(e) => setCarrera(e.target.value)}>
              <option value="">{t('completarDatos.carreraPlaceholder')}</option>
              {CARRERAS.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div className={styles.row2}>
            <div className="field">
              <label htmlFor="grado">{t('completarDatos.grado')}</label>
              <input id="grado" value={grado} onChange={(e) => setGrado(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="grupo">{t('completarDatos.grupo')}</label>
              <input id="grupo" value={grupo} onChange={(e) => setGrupo(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="idioma">{t('completarDatos.idioma')}</label>
            <select id="idioma" value={idioma} onChange={(e) => setIdioma(e.target.value)}>
              <option value="">{t('completarDatos.idiomaPlaceholder')}</option>
              {IDIOMAS.map((i) => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>

          {error && <span className="error-text">{error}</span>}

          <div style={{ display: 'flex', gap: 10 }}>
            <button type="button" className="btn btn-secondary" onClick={omitir} disabled={loading}>
              {t('completarDatos.omitir')}
            </button>
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? t('completarDatos.guardando') : t('completarDatos.guardar')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
