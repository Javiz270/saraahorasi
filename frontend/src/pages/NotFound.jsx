import { NavLink } from 'react-router-dom'
import { useLanguage } from '../context/LanguageContext'

export default function NotFound() {
  const { t } = useLanguage()

  return (
    <div className="container" style={{ padding: '120px 24px', textAlign: 'center' }}>
      <h1 style={{ fontSize: '2rem', marginBottom: 12 }}>{t('notFound.title')}</h1>
      <p style={{ marginBottom: 24 }}>{t('notFound.text')}</p>
      <NavLink to="/" className="btn btn-primary">{t('notFound.volver')}</NavLink>
    </div>
  )
}
