import { useEffect, useState } from 'react'
import { api } from '../lib/api'

export function useBuscarEstudiante(matricula) {
  const [estudiante, setEstudiante] = useState(null)
  const [buscando, setBuscando] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setEstudiante(null)
    setError('')

    if (!/^[0-9]{4}$/.test(matricula)) return

    let cancelado = false
    setBuscando(true)
    const timeout = setTimeout(() => {
      api
        .get(`/perfiles/buscar/${matricula}`)
        .then((data) => !cancelado && setEstudiante(data))
        .catch(() => !cancelado && setError('No existe un estudiante con esa matrícula.'))
        .finally(() => !cancelado && setBuscando(false))
    }, 300)

    return () => {
      cancelado = true
      clearTimeout(timeout)
    }
  }, [matricula])

  return { estudiante, buscando, error }
}
