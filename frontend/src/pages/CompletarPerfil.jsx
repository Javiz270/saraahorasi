import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { supabase } from '../lib/supabaseClient'
import styles from './Auth.module.css'

const MATRICULA_REGEX = /^[0-9]{4}$/

export default function CompletarPerfil() {
  const { user, perfil, refreshPerfil } = useAuth()
  const { t } = useLanguage()
  const [nombre, setNombre] = useState(perfil?.nombre || '')
  const [matricula, setMatricula] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!MATRICULA_REGEX.test(matricula)) {
      setError(t('completarPerfil.matriculaInvalida'))
      return
    }

    setLoading(true)
    const { error } = await supabase
      .from('perfiles')
      .update({ nombre, matricula })
      .eq('id', user.id)
    setLoading(false)

    if (error) {
      setError(error.message.includes('unique') ? t('completarPerfil.matriculaTomada') : error.message)
      return
    }

    await refreshPerfil()
    navigate('/panel')
  }

  return (
    <div className={styles.wrap}>
      <div className={`card ${styles.card}`}>
        <h1 className={styles.title}>{t('completarPerfil.title')}</h1>
        <p className={styles.subtitle}>{t('completarPerfil.subtitle')}</p>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="nombre">{t('completarPerfil.nombre')}</label>
            <input id="nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="matricula">{t('completarPerfil.matricula')}</label>
            <input
              id="matricula"
              required
              maxLength={4}
              placeholder="0000"
              value={matricula}
              onChange={(e) => setMatricula(e.target.value.replace(/\D/g, ''))}
            />
          </div>

          {error && <span className="error-text">{error}</span>}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? t('completarPerfil.guardando') : t('completarPerfil.guardar')}
          </button>
        </form>
      </div>
    </div>
  )
}
