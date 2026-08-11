import { NavLink } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

export default function Footer() {
  const { t } = useLanguage()

  return (
    <footer style={{ borderTop: '1px solid var(--color-border)', padding: '40px 0', marginTop: 80 }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
        <p style={{ fontSize: '0.85rem' }}>{t('footer.texto')(new Date().getFullYear())}</p>
        <nav style={{ display: 'flex', gap: 20 }}>
          <NavLink to="/quienes-somos" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {t('nav.quienesSomos')}
          </NavLink>
          <NavLink to="/dudas" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {t('nav.dudas')}
          </NavLink>
          <NavLink to="/cubiculos" style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {t('nav.verCubiculos')}
          </NavLink>
        </nav>
      </div>
    </footer>
  )
}
