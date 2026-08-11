import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabaseClient'
import { Reveal } from '../components/RevealSection'
import { useLanguage } from '../context/LanguageContext'
import styles from './Dudas.module.css'

export default function Dudas() {
  const { t } = useLanguage()
  const [faqs, setFaqs] = useState([])
  const [abierta, setAbierta] = useState(null)

  useEffect(() => {
    supabase
      .from('faqs')
      .select('*')
      .order('orden')
      .then(({ data }) => setFaqs(data ?? []))
  }, [])

  return (
    <div>
      <div className={styles.header}>
        <div className="container">
          <Reveal>
            <h1 className={styles.title}>{t('dudas.title')}</h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p>{t('dudas.subtitle')}</p>
          </Reveal>
        </div>
      </div>

      <div className={styles.list}>
        {faqs.map((faq, i) => {
          const abierto = abierta === faq.id
          return (
            <Reveal key={faq.id} delay={Math.min(i * 0.04, 0.3)}>
              <div className={`card ${styles.item}`}>
                <button className={styles.question} onClick={() => setAbierta(abierto ? null : faq.id)}>
                  {faq.pregunta}
                  <svg
                    className={`${styles.chevron} ${abierto ? styles.chevronOpen : ''}`}
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
                <AnimatePresence>
                  {abierto && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      style={{ overflow: 'hidden' }}
                    >
                      <p className={styles.answer}>{faq.respuesta}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </Reveal>
          )
        })}
        {faqs.length === 0 && <p>{t('dudas.vacio')}</p>}
      </div>
    </div>
  )
}
