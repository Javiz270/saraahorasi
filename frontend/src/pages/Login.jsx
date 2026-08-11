import { useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import { useLanguage } from '../context/LanguageContext'
import styles from './Auth.module.css'

export default function Login() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    setLoading(false)
    if (error) {
      setError(t('login.error'))
      return
    }
    navigate('/panel')
  }

  const handleGoogle = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}/panel` },
    })
  }

  return (
    <div className={styles.wrap}>
      <div className={`card ${styles.card}`}>
        <h1 className={styles.title}>{t('login.title')}</h1>
        <p className={styles.subtitle}>{t('login.subtitle')}</p>

        <button className={`btn btn-secondary ${styles.googleBtn}`} onClick={handleGoogle} type="button">
          {t('login.google')}
        </button>

        <div className={styles.divider}>{t('login.divider')}</div>

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="email">{t('login.correo')}</label>
            <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="field">
            <label htmlFor="password">{t('login.contrasena')}</label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <span className="error-text">{error}</span>}

          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? t('login.entrando') : t('login.entrar')}
          </button>
        </form>

        <p className={styles.footerText}>
          {t('login.sinCuenta')} <NavLink to="/registro">{t('login.registrate')}</NavLink>
        </p>
      </div>
    </div>
  )
}
