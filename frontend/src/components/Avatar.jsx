export default function Avatar({ nombre, size = 40 }) {
  const url = `https://ui-avatars.com/api/?name=${encodeURIComponent(nombre || '?')}&background=7a4a24&color=fff&bold=true&rounded=true&size=${size * 2}`

  return (
    <img
      src={url}
      alt={nombre ? `Avatar de ${nombre}` : 'Avatar'}
      width={size}
      height={size}
      style={{ borderRadius: '50%', flexShrink: 0 }}
    />
  )
}
