import { Navigate, useNavigate } from 'react-router-dom'
import Mascota from '../../componentes/mascota/mascota.jsx'
import Barra from './barra.jsx'
import Menu from './menu.jsx'
import './dashboard.css'

// Página principal tras iniciar sesión.
// "ana.lopez@empresa.com" -> "Ana Lopez"
const nombreDe = (correo) =>
  correo
    .split('@')[0]
    .split(/[._-]+/)
    .filter(Boolean)
    .map((p) => p[0].toUpperCase() + p.slice(1))
    .join(' ') || 'usuario'

export default function Dashboard() {
  const navigate = useNavigate()
  // shortcut: sin backend de autenticación, la "sesión" es solo el correo guardado al entrar
  const correo = sessionStorage.getItem('correo')

  if (!correo) return <Navigate to="/" replace />

  const salir = () => {
    sessionStorage.removeItem('correo')
    navigate('/')
  }

  return (
    <>
      <div className="dash">
        <Barra salir={salir} />
        <main className="dash__principal">
          <Menu nombre={nombreDe(correo)} />
        </main>
      </div>
      <Mascota estado="reposo" />
    </>
  )
}
