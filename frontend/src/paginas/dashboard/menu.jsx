import { enderezar, inclinar } from '../../lib/inclinar.js'
import Icono from './iconos.jsx'
import { OPCIONES } from './opciones.js'
import './menu.css'

// Accesos del inicio: las mismas cuatro opciones de la barra lateral, en tarjetas grandes.

export default function Menu({ nombre }) {
  return (
    <nav className="menu" aria-label="Accesos rápidos">
      <h2>Hola, {nombre}</h2>
      <p className="menu__ayuda">¿Qué quieres hacer hoy?</p>

      <ul className="menu__lista">
        {OPCIONES.map((o, i) => (
          <li key={o.titulo} style={{ '--i': i }}>
            <a className="menu__tarjeta" href="#menu" onPointerMove={inclinar} onPointerLeave={enderezar}>
              <span className="menu__icono">
                <Icono nombre={o.icono} />
              </span>
              <strong>{o.titulo}</strong>
              <span className="menu__texto">{o.texto}</span>
            </a>
          </li>
        ))}
      </ul>

      <p className="menu__nota">Demostración: el servicio de autenticación aún no está conectado.</p>
    </nav>
  )
}
