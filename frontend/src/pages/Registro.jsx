import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useLanguage } from '../context/LanguageContext'
import styles from './Auth.module.css'

const MATRICULA_REGEX = /^[0-9]{4}$/

export default function Registro() {
  const { t } = useLanguage()
  const [nombre, setNombre] = useState('')
  const [matricula, setMatricula] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [confirmarCorreo, setConfirmarCorreo] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!MATRICULA_REGEX.test(matricula)) {
      setError(t('registro.matriculaInvalida'))
      return
    }

    setLoading(true)
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { nombre, matricula } },
    })
    setLoading(false)

    if (error) {
      if (error.message.toLowerCase().includes('matricula') || error.status === 500) {
        setError(t('registro.matriculaTomada'))
      } else {
        setError(error.message)
      }
      return
    }

    if (data.session) {
      navigate('/panel')
    } else {
      setConfirmarCorreo(true)
    }
  }

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/panel` },
    })
  }

  if (confirmarCorreo) {
    return (
      <div className={styles.wrap}>
        <div className={`card ${styles.card}`}>
          <h1 className={styles.title}>{t('registro.revisaCorreo')}</h1>
          <p>{t('registro.confirmacionEnviada')(email)}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.wrap}>
      <div className={`card ${styles.card}`}>
        <h1 className={styles.title}>{t('registro.title')}</h1>
        <p className={styles.subtitle}>{t('registro.subtitle')}</p>

        <button className={`btn btn-secondary ${styles.googleBtn}`} onClick={handleGoogle} type="button">
          {t('registro.google')}
        </button>

        <div className={styles.divider}>{t('registro.divider')}</div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="nombre">{t('registro.nombre')}</label>
            <input id="nombre" required value={nombre} onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="matricula">{t('registro.matricula')}</label>
            <input
              id="matricula"
              required
              maxLength={4}
              placeholder="0000"
              value={matricula}
              onChange={(e) => setMatricula(e.target.value.replace(/\D/g, ''))}
            />
          </div>
          <div className="field">
            <label htmlFor="email">{t('registro.correo')}</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">{t('registro.contrasena')}</label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <span className="error-text">{error}</span>}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? t('registro.creando') : t('registro.crear')}
          </button>
        </form>

        <p className={styles.footerText}>
          {t('registro.yaTienesCuenta')} <NavLink to="/login">{t('registro.iniciaSesion')}</NavLink>
        </p>
      </div>
    </div>
  )
}
