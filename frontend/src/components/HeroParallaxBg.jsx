import { motion, useScroll, useTransform } from 'framer-motion'
import SmartImage from './SmartImage'

/**
 * Capa decorativa detrás del hero: si existe /images/hero-bg.jpg se usa como
 * fondo con parallax (se mueve más lento que el scroll); si no, quedan solo
 * las manchas de color. Todo se desvanece al bajar.
 */
export default function HeroParallaxBg() {
  const { scrollY } = useScroll()
  const yBg = useTransform(scrollY, [0, 900], [0, 180])
  const y1 = useTransform(scrollY, [0, 900], [0, 260])
  const y2 = useTransform(scrollY, [0, 900], [0, 140])
  const opacity = useTransform(scrollY, [0, 500], [1, 0])

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
      <motion.div style={{ y: yBg, opacity, position: 'absolute', top: '-10%', left: 0, right: 0, bottom: '-10%' }}>
        <SmartImage src="/images/hero-bg.jpg" alt="" fallback={null} style={{ opacity: 0.36 }} />
      </motion.div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, var(--color-bg) 0%, rgba(248,242,233,0.4) 45%, var(--color-bg) 100%)',
        }}
      />

      <motion.div
        style={{
          y: y1,
          opacity,
          position: 'absolute',
          top: '-10%',
          right: '-8%',
          width: 480,
          height: 480,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(122,74,36,0.16), rgba(122,74,36,0) 70%)',
          filter: 'blur(10px)',
        }}
      />
      <motion.div
        style={{
          y: y2,
          opacity,
          position: 'absolute',
          top: '20%',
          left: '-10%',
          width: 420,
          height: 420,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(169,113,74,0.18), rgba(169,113,74,0) 70%)',
          filter: 'blur(10px)',
        }}
      />
      <motion.div
        style={{
          y: y1,
          opacity,
          position: 'absolute',
          bottom: '-15%',
          left: '30%',
          width: 360,
          height: 360,
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(79,107,58,0.12), rgba(79,107,58,0) 70%)',
          filter: 'blur(10px)',
        }}
      />
    </div>
  )
}
