import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // En Windows, vigilar public/images provoca crashes (EBUSY) cuando un
      // archivo recien copiado todavia esta "ocupado". No hace falta vigilar
      // esta carpeta de todos modos: son fotos estaticas, no codigo.
      ignored: ['**/public/images/**'],
    },
  },
})
