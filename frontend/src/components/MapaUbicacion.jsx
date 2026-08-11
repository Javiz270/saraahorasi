const ADDRESS = import.meta.env.VITE_MAPS_ADDRESS

export default function MapaUbicacion() {
  if (!ADDRESS) {
    return (
      <div
        style={{
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 24,
          color: 'var(--color-text-muted)',
          fontSize: '0.85rem',
        }}
      >
        Falta configurar VITE_MAPS_ADDRESS en el .env para mostrar el mapa aquí.
      </div>
    )
  }

  return (
    <iframe
      title="Ubicación del Learning Commons"
      src={`https://maps.google.com/maps?q=${encodeURIComponent(ADDRESS)}&output=embed`}
      width="100%"
      height="100%"
      style={{ border: 0 }}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
  )
}
