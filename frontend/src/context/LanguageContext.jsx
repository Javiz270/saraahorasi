import { createContext, useContext, useState } from 'react'
import { STRINGS } from '../lib/i18n'

const LanguageContext = createContext(null)

function leerIdiomaInicial() {
  const guardado = localStorage.getItem('idioma')
  if (guardado === 'es' || guardado === 'en') return guardado
  return 'es'
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(leerIdiomaInicial)

  const setLang = (nuevo) => {
    setLangState(nuevo)
    localStorage.setItem('idioma', nuevo)
  }

  const t = (path) => {
    const partes = path.split('.')
    let valor = STRINGS[lang]
    for (const parte of partes) {
      valor = valor?.[parte]
    }
    if (valor === undefined) return path
    return valor
  }

  return <LanguageContext.Provider value={{ lang, setLang, t }}>{children}</LanguageContext.Provider>
}

export function useLanguage() {
  const ctx = useContext(LanguageContext)
  if (!ctx) throw new Error('useLanguage debe usarse dentro de <LanguageProvider>')
  return ctx
}
