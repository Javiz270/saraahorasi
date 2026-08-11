import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ProtectedRoute from './components/ProtectedRoute'
import Landing from './pages/Landing'
import QuienesSomos from './pages/QuienesSomos'
import Dudas from './pages/Dudas'
import VerCubiculos from './pages/VerCubiculos'
import Login from './pages/Login'
import Registro from './pages/Registro'
import CompletarPerfil from './pages/CompletarPerfil'
import CompletarDatos from './pages/CompletarDatos'
import PanelRedirect from './pages/PanelRedirect'
import PanelEstudiante from './pages/panels/PanelEstudiante'
import PanelBibliotecaria from './pages/panels/PanelBibliotecaria'
import PanelAdmin from './pages/panels/PanelAdmin'
import NotFound from './pages/NotFound'

function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/quienes-somos" element={<QuienesSomos />} />
          <Route path="/dudas" element={<Dudas />} />
          <Route path="/cubiculos" element={<VerCubiculos />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />

          <Route
            path="/completar-perfil"
            element={
              <ProtectedRoute>
                <CompletarPerfil />
              </ProtectedRoute>
            }
          />
          <Route
            path="/completar-datos"
            element={
              <ProtectedRoute>
                <CompletarDatos />
              </ProtectedRoute>
            }
          />
          <Route
            path="/panel"
            element={
              <ProtectedRoute>
                <PanelRedirect />
              </ProtectedRoute>
            }
          />
          <Route
            path="/panel/estudiante"
            element={
              <ProtectedRoute roles={['estudiante']}>
                <PanelEstudiante />
              </ProtectedRoute>
            }
          />
          <Route
            path="/panel/bibliotecaria"
            element={
              <ProtectedRoute roles={['bibliotecaria', 'admin']}>
                <PanelBibliotecaria />
              </ProtectedRoute>
            }
          />
          <Route
            path="/panel/admin"
            element={
              <ProtectedRoute roles={['admin']}>
                <PanelAdmin />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <Footer />
    </>
  )
}

export default App
