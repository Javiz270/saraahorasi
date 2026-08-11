import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import TabEspacios from './TabEspacios'
import TabAreasComunes from './TabAreasComunes'
import TabLibros from './TabLibros'
import TabBitacora from './TabBitacora'
import styles from './Panel.module.css'

const TABS = [
  { key: 'espacios', label: 'Espacios', Componente: TabEspacios },
  { key: 'areas', label: 'Áreas comunes', Componente: TabAreasComunes },
  { key: 'libros', label: 'Libros', Componente: TabLibros },
  { key: 'bitacora', label: 'Bitácora de hoy', Componente: TabBitacora },
]

export default function PanelBibliotecaria() {
  const { perfil } = useAuth()
  const [tab, setTab] = useState('espacios')
  const Activo = TABS.find((t) => t.key === tab).Componente

  return (
    <div>
      <div className={styles.header}>
        <div className="container">
          <h1 className={styles.title}>Panel de bibliotecaria</h1>
          <p className={styles.subtitle}>Hola, {perfil?.nombre?.split(' ')[0]}. Aquí operas el Learning Commons.</p>
          <div className={styles.tabs}>
            {TABS.map((t) => (
              <button
                key={t.key}
                className={`${styles.tab} ${tab === t.key ? styles.tabActive : ''}`}
                onClick={() => setTab(t.key)}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={`container ${styles.body}`}>
        <Activo />
      </div>
    </div>
  )
}
