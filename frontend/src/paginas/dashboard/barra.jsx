import BotonTema from '../../componentes/boton-tema/boton-tema.jsx'
import { LogoBoleto } from '../../componentes/logo/logo.jsx'
import Icono from './iconos.jsx'
import { OPCIONES } from './opciones.js'
import './barra.css'

// Barra lateral izquierda: marca, las cuatro opciones y, abajo, cerrar sesión y el tema.
// En pantallas estrechas pasa a ser una barra superior sin las opciones (siguen en el inicio).
export default function Barra({ salir }) {
  return (
    <aside className="barra">
      <div className="barra__marca">
        <LogoBoleto className="barra__logo" />
        <span>TiCkTon</span>
      </div>

      <nav className="barra__nav" aria-label="Menú principal">
        <ul>
          {OPCIONES.map((o) => (
            <li key={o.titulo}>
              <a className="barra__item" href="#menu">
                <Icono nombre={o.icono} />
                <span>{o.titulo}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="barra__pie">
        <button type="button" className="barra__item" onClick={salir} aria-label="Cerrar sesión">
          <Icono nombre="salir" />
          <span>Cerrar sesión</span>
        </button>
        <BotonTema />
      </div>
    </aside>
  )
}
