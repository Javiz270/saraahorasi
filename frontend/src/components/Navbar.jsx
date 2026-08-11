import { useState } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import Avatar from './Avatar'
import styles from './Navbar.module.css'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { session, perfil, signOut } = useAuth()
  const { lang, setLang, t } = useLanguage()
  const navigate = useNavigate()
  const location = useLocation()

  const NAV_LINKS = [
    { to: '/', label: t('nav.inicio'), end: true },
    { to: '/quienes-somos', label: t('nav.quienesSomos') },
    { to: '/cubiculos', label: t('nav.verCubiculos') },
    { to: '/dudas', label: t('nav.dudas') },
  ]

  const cerrarSesion = async () => {
    await signOut()
    setOpen(false)
    navigate('/')
  }

  const esActivo = (link) =>
    link.end ? location.pathname === link.to : location.pathname.startsWith(link.to)

  const languageSwitcher = (
    <div className={styles.langSwitch} role="group" aria-label="Idioma / Language">
      <button
        className={lang === 'es' ? styles.langActive : ''}
        onClick={() => setLang('es')}
        aria-pressed={lang === 'es'}
      >
        ES
      </button>
      <button
        className={lang === 'en' ? styles.langActive : ''}
        onClick={() => setLang('en')}
        aria-pressed={lang === 'en'}
      >
        EN
      </button>
    </div>
  )

  const authContent = session ? (
    <div className={styles.userMenu}>
      <NavLink to="/panel" title={t('nav.miPanel')} onClick={() => setOpen(false)}>
        <Avatar nombre={perfil?.nombre} size={34} />
      </NavLink>
      <div>
        <div className={styles.userName}>{perfil?.nombre?.split(' ')[0] || 'Cuenta'}</div>
        <div className={styles.userRol}>{perfil?.rol}</div>
      </div>
      <button className="btn btn-secondary" onClick={cerrarSesion}>
        {t('nav.salir')}
      </button>
    </div>
  ) : (
    <>
      <NavLink to="/login" className="btn btn-secondary" onClick={() => setOpen(false)}>
        {t('nav.login')}
      </NavLink>
      <NavLink to="/registro" className="btn btn-primary" onClick={() => setOpen(false)}>
        {t('nav.registrarse')}
      </NavLink>
    </>
  )

  return (
    <header className={styles.header}>
      <div className={`container ${styles.bar}`}>
        <NavLink to="/" className={styles.brand}>
          <img src="/favicon.png?v=3" alt="" className={styles.logo} />
          Learning Commons
        </NavLink>

        <nav className={`${styles.links} ${open ? styles.linksOpen : ''}`}>
          {NAV_LINKS.map((link) => {
            const activo = esActivo(link)
            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={`${styles.navItem} ${activo ? styles.navItemActive : ''}`}
                onClick={() => setOpen(false)}
              >
                <span className={styles.navItemLabel}>{link.label}</span>
                {activo && (
                  <motion.span
                    layoutId="navPill"
                    className={styles.navPill}
                    transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                  />
                )}
              </NavLink>
            )
          })}
          <div className={styles.mobileAuth}>
            {languageSwitcher}
            {authContent}
          </div>
        </nav>

        <div className={styles.actions}>
          <div className={styles.desktopLang}>{languageSwitcher}</div>
          <div className={styles.desktopAuth}>{authContent}</div>

          <button className={styles.burger} onClick={() => setOpen((v) => !v)} aria-label="Abrir menú">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 6h18M3 12h18M3 18h18" strokeLinecap="round" />
            </svg>
          </button>
        </div>
      </div>
    </header>
  )
}
