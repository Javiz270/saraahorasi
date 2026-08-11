import FeatureSection, { Reveal } from '../components/RevealSection'
import MapaUbicacion from '../components/MapaUbicacion'
import SmartImage from '../components/SmartImage'
import { useLanguage } from '../context/LanguageContext'

function BloqueColor({ gradient, children }) {
  return (
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: gradient,
        color: '#fff',
        fontSize: '3rem',
        fontWeight: 700,
      }}
    >
      {children}
    </div>
  )
}

export default function QuienesSomos() {
  const { t } = useLanguage()

  return (
    <div>
      <section style={{ padding: '96px 24px 40px', textAlign: 'center' }}>
        <div className="container">
          <Reveal>
            <h1 style={{ fontSize: 'clamp(2rem, 4vw, 2.8rem)', maxWidth: 700, margin: '0 auto 16px' }}>
              {t('quienes.title')}
            </h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p style={{ maxWidth: 560, margin: '0 auto', fontSize: '1.05rem' }}>{t('quienes.subtitle')}</p>
          </Reveal>
        </div>
      </section>

      <FeatureSection
        eyebrow={t('quienes.s1Eyebrow')}
        title={t('quienes.s1Title')}
        description={t('quienes.s1Desc')}
        image={
          <SmartImage
            src="/images/quienes-mision.jpg"
            alt="Learning Commons"
            fallback={<BloqueColor gradient="linear-gradient(135deg,#5f3a1c,#a9714a)">LC</BloqueColor>}
          />
        }
      />

      <FeatureSection
        reverse
        eyebrow={t('quienes.s2Eyebrow')}
        title={t('quienes.s2Title')}
        description={t('quienes.s2Desc')}
        image={
          <SmartImage
            src="/images/quienes-equipo.jpg"
            alt="Learning Commons"
            fallback={<BloqueColor gradient="linear-gradient(135deg,#4a5233,#7c8a5a)">🤝</BloqueColor>}
          />
        }
      />

      <FeatureSection
        eyebrow={t('quienes.s3Eyebrow')}
        title={t('quienes.s3Title')}
        description={t('quienes.s3Desc')}
        image={<MapaUbicacion />}
      />
    </div>
  )
}
