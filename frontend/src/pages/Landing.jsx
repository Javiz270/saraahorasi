import { NavLink } from 'react-router-dom'
import FeatureSection, { Reveal } from '../components/RevealSection'
import HeroParallaxBg from '../components/HeroParallaxBg'
import SmartImage from '../components/SmartImage'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import styles from './Landing.module.css'

function Icon({ path }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {path}
    </svg>
  )
}

function Placeholder({ gradient, icon }) {
  return (
    <div className={styles.placeholder} style={{ background: gradient }}>
      <Icon path={icon} />
    </div>
  )
}

const ICONS = {
  cubiculo: <path d="M4 21V8l8-5 8 5v13M4 21h16M9 21v-6h6v6" />,
  idioma: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18" /></>,
  compu: <><rect x="3" y="4" width="18" height="12" rx="2" /><path d="M8 20h8M12 16v4" /></>,
  areaComun: <><circle cx="8" cy="9" r="3" /><circle cx="16" cy="9" r="3" /><path d="M2 20c0-3 2.7-5 6-5s6 2 6 5M10 20c0-3 2.7-5 6-5s6 2 6 5" /></>,
  libro: <><path d="M4 4.5A2.5 2.5 0 016.5 2H20v17H6.5A2.5 2.5 0 004 16.5v-12z" /><path d="M4 16.5A2.5 2.5 0 016.5 19H20" /></>,
}

export default function Landing() {
  const { session } = useAuth()
  const { t } = useLanguage()

  return (
    <div>
      <section className={styles.hero} style={{ position: 'relative' }}>
        <HeroParallaxBg />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <Reveal>
            <h1 className={styles.heroTitle}>{t('landing.heroTitle')}</h1>
          </Reveal>
          <Reveal delay={0.08}>
            <p className={styles.heroSubtitle}>{t('landing.heroSubtitle')}</p>
          </Reveal>
          <Reveal delay={0.16}>
            <div className={styles.heroActions}>
              <NavLink to="/cubiculos" className="btn btn-primary">
                {t('landing.verCubiculosBtn')}
              </NavLink>
              {!session && (
                <NavLink to="/registro" className="btn btn-secondary">
                  {t('landing.crearCuenta')}
                </NavLink>
              )}
            </div>
          </Reveal>
        </div>

        <div className={`container ${styles.stats}`} style={{ position: 'relative', zIndex: 1 }}>
          {[
            ['5', t('landing.statCubiculos')],
            ['2', t('landing.statSalones')],
            ['28', t('landing.statComputadoras')],
            ['1', t('landing.statSala')],
          ].map(([n, label], i) => (
            <Reveal key={label} delay={i * 0.05}>
              <div className={styles.stat}>
                <div className={styles.statNumber}>{n}</div>
                <div className={styles.statLabel}>{label}</div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <FeatureSection
        eyebrow={t('landing.s1Eyebrow')}
        title={t('landing.s1Title')}
        description={t('landing.s1Desc')}
        image={
          <SmartImage
            src="/images/cubiculos.jpg"
            alt={t('landing.s1Eyebrow')}
            fallback={<Placeholder gradient="linear-gradient(135deg,#5f3a1c,#8b5e34)" icon={ICONS.cubiculo} />}
          />
        }
      />

      <FeatureSection
        reverse
        eyebrow={t('landing.s2Eyebrow')}
        title={t('landing.s2Title')}
        description={t('landing.s2Desc')}
        image={
          <SmartImage
            src="/images/idiomas.jpg"
            alt={t('landing.s2Eyebrow')}
            fallback={<Placeholder gradient="linear-gradient(135deg,#a15c2c,#d9a15f)" icon={ICONS.idioma} />}
          />
        }
      />

      <FeatureSection
        eyebrow={t('landing.s3Eyebrow')}
        title={t('landing.s3Title')}
        description={t('landing.s3Desc')}
        image={
          <SmartImage
            src="/images/computadoras.jpg"
            alt={t('landing.s3Eyebrow')}
            fallback={<Placeholder gradient="linear-gradient(135deg,#4a5233,#7c8a5a)" icon={ICONS.compu} />}
          />
        }
      />

      <FeatureSection
        reverse
        eyebrow={t('landing.s4Eyebrow')}
        title={t('landing.s4Title')}
        description={t('landing.s4Desc')}
        image={
          <SmartImage
            src="/images/areas-comunes.jpg"
            alt={t('landing.s4Eyebrow')}
            fallback={<Placeholder gradient="linear-gradient(135deg,#8c4a2f,#c17a4f)" icon={ICONS.areaComun} />}
          />
        }
      />

      <FeatureSection
        eyebrow={t('landing.s5Eyebrow')}
        title={t('landing.s5Title')}
        description={t('landing.s5Desc')}
        image={
          <SmartImage
            src="/images/libros.jpg"
            alt={t('landing.s5Eyebrow')}
            fallback={<Placeholder gradient="linear-gradient(135deg,#6b2e2e,#a15050)" icon={ICONS.libro} />}
          />
        }
      />

      {!session && (
        <div className="container">
          <Reveal>
            <div className={styles.ctaFinal}>
              <h2>{t('landing.ctaTitle')}</h2>
              <p>{t('landing.ctaText')}</p>
              <NavLink to="/registro" className="btn" style={{ background: '#fff', color: 'var(--color-accent)' }}>
                {t('landing.ctaBtn')}
              </NavLink>
            </div>
          </Reveal>
        </div>
      )}
    </div>
  )
}
