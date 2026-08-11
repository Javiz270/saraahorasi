import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { Reveal } from '../components/RevealSection'
import { useLanguage } from '../context/LanguageContext'
import styles from './VerCubiculos.module.css'

const CAPACIDAD_VARIABLE = new Set(['sala_conferencia', 'area_comun'])
const SIN_TOPE = new Set(['salon_idioma'])

export default function VerCubiculos() {
  const { t } = useLanguage()
  const [espacios, setEspacios] = useState([])
  const [areaComun, setAreaComun] = useState(null)
  const [tipo, setTipo] = useState('todos')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const TIPOS = [
    { value: 'todos', label: t('cubiculos.tabTodos') },
    { value: 'cubiculo', label: t('cubiculos.tabCubiculos') },
    { value: 'salon_idioma', label: t('cubiculos.tabSalones') },
    { value: 'sala_conferencia', label: t('cubiculos.tabSala') },
    { value: 'computadora', label: t('cubiculos.tabComputadoras') },
    { value: 'area_comun', label: t('cubiculos.tabAreaComun') },
  ]

  const cargar = async () => {
    setLoading(true)
    setError('')
    try {
      const [espaciosData, areaComunData] = await Promise.all([
        api.get('/espacios/'),
        api.get('/areas-comunes/disponibilidad'),
      ])
      setEspacios(espaciosData)
      setAreaComun(areaComunData)
    } catch (err) {
      setError(t('cubiculos.error'))
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    cargar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const items = [
    ...espacios,
    areaComun && {
      id: 'area_comun',
      tipo: 'area_comun',
      nombre: t('cubiculos.tabAreaComun'),
      capacidad: areaComun.capacidad,
      libres: areaComun.libres,
      disponible: areaComun.libres > 0,
    },
  ].filter(Boolean)

  const visibles = tipo === 'todos' ? items : items.filter((e) => e.tipo === tipo)

  return (
    <div>
      <div className={styles.header}>
        <div className="container">
          <Reveal>
            <h1 className={styles.title}>{t('cubiculos.title')}</h1>
          </Reveal>
          <Reveal delay={0.06}>
            <p>{t('cubiculos.subtitle')}</p>
          </Reveal>

          <div className={styles.tabs}>
            {TIPOS.map((tipoItem) => (
              <button
                key={tipoItem.value}
                className={`${styles.tab} ${tipo === tipoItem.value ? styles.tabActive : ''}`}
                onClick={() => setTipo(tipoItem.value)}
              >
                {tipoItem.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && <p className="container">{t('cubiculos.cargando')}</p>}
      {error && <p className="container error-text">{error}</p>}

      {!loading && !error && (
        <div className={styles.grid}>
          {visibles.map((e) => (
            <div key={e.id} className={`card ${styles.item}`}>
              <div className={styles.itemName}>{e.nombre}</div>
              {!SIN_TOPE.has(e.tipo) && (
                <div className={styles.itemMeta}>
                  {t('cubiculos.capacidad')}: {e.capacidad}
                </div>
              )}
              {SIN_TOPE.has(e.tipo) ? (
                <span className={`tag ${e.ocupados > 0 ? 'tag-ocupado' : 'tag-disponible'}`}>
                  {e.ocupados > 0
                    ? `${e.ocupados} ${e.ocupados === 1 ? t('cubiculos.estudiante') : t('cubiculos.estudiantes')}`
                    : t('cubiculos.vacioEstado')}
                </span>
              ) : CAPACIDAD_VARIABLE.has(e.tipo) ? (
                <span className={`tag ${e.libres > 0 ? 'tag-disponible' : 'tag-ocupado'}`}>
                  {e.libres} {t('cubiculos.libres')}
                </span>
              ) : (
                <span className={`tag ${e.disponible ? 'tag-disponible' : 'tag-ocupado'}`}>
                  {e.disponible ? t('cubiculos.disponible') : t('cubiculos.ocupado')}
                </span>
              )}
            </div>
          ))}
          {visibles.length === 0 && <p>{t('cubiculos.sinResultados')}</p>}
        </div>
      )}
    </div>
  )
}
