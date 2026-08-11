import { useState } from 'react'

/**
 * Muestra una imagen real de /public/images si existe; si no (404 o src
 * vacío), cae en el "fallback" (ej. el degradado con ícono) sin romper nada.
 */
export default function SmartImage({ src, alt = '', fallback, style }) {
  const [fallo, setFallo] = useState(false)

  if (!src || fallo) return fallback ?? null

  return (
    <img
      src={src}
      alt={alt}
      style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }}
      onError={() => setFallo(true)}
    />
  )
}
