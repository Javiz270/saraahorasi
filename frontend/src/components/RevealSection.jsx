import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'

const variants = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0 },
}

export function Reveal({ children, delay = 0, className, style }) {
  return (
    <motion.div
      className={className}
      style={style}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={variants}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}

/**
 * Como Reveal, pero además el contenido va "flotando" (parallax) conforme
 * la sección pasa por el viewport al hacer scroll.
 */
function ParallaxReveal({ children, delay = 0, style }) {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-40, 40])

  return (
    <Reveal delay={delay} style={style}>
      <div ref={ref} style={{ width: '100%', height: '100%', overflow: 'hidden', position: 'relative' }}>
        <motion.div
          style={{ y, position: 'absolute', top: -40, left: 0, right: 0, height: 'calc(100% + 80px)' }}
        >
          {children}
        </motion.div>
      </div>
    </Reveal>
  )
}

/**
 * Sección estilo Apple/Sensata: texto + imagen alternados, con reveal al
 * hacer scroll y la imagen con un ligero efecto parallax.
 */
export default function FeatureSection({ eyebrow, title, description, image, reverse = false, children }) {
  return (
    <section className="container" style={{ padding: '96px 24px' }}>
      <div className="feature-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>
        <Reveal delay={reverse ? 0.1 : 0} style={{ order: reverse ? 2 : 1 }}>
          {eyebrow && (
            <span
              className="tag"
              style={{ background: 'var(--color-accent-soft)', color: 'var(--color-accent)', marginBottom: 16 }}
            >
              {eyebrow}
            </span>
          )}
          <h2 style={{ fontSize: 'clamp(1.8rem, 3vw, 2.6rem)', marginTop: 16, marginBottom: 18 }}>{title}</h2>
          <p style={{ fontSize: '1.05rem', maxWidth: 460 }}>{description}</p>
          {children && <div style={{ marginTop: 28 }}>{children}</div>}
        </Reveal>

        <ParallaxReveal
          delay={reverse ? 0 : 0.1}
          style={{
            order: reverse ? 1 : 2,
            borderRadius: 'var(--radius-lg)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-lg)',
            aspectRatio: '4 / 3',
            background: 'var(--color-accent-soft)',
          }}
        >
          {image}
        </ParallaxReveal>
      </div>
    </section>
  )
}
