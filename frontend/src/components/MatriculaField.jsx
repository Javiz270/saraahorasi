import { useEffect } from 'react'
import { useBuscarEstudiante } from '../hooks/useBuscarEstudiante'

export default function MatriculaField({ matricula, onMatriculaChange, onEstudianteChange }) {
  const { estudiante, buscando, error } = useBuscarEstudiante(matricula)

  useEffect(() => {
    onEstudianteChange?.(estudiante)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estudiante])

  return (
    <div className="field">
      <label htmlFor="matricula">Matrícula</label>
      <input
        id="matricula"
        placeholder="0000"
        maxLength={4}
        value={matricula}
        onChange={(e) => onMatriculaChange(e.target.value.replace(/\D/g, ''))}
      />
      {buscando && <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>Buscando…</span>}
      {error && <span className="error-text">{error}</span>}
      {estudiante && (
        <div
          style={{
            background: 'var(--color-accent-soft)',
            borderRadius: 'var(--radius-sm)',
            padding: '10px 12px',
            fontSize: '0.85rem',
          }}
        >
          <strong>{estudiante.nombre}</strong>
          <div style={{ color: 'var(--color-text-muted)' }}>
            {[estudiante.carrera, estudiante.grado, estudiante.grupo].filter(Boolean).join(' · ') || 'Sin datos adicionales'}
          </div>
        </div>
      )}
    </div>
  )
}
