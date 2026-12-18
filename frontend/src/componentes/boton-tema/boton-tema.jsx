import { useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'
import { esOscuro } from '../../lib/tema.js'
import './boton-tema.css'

// Botón de claro/oscuro, el mismo en el login y en el dashboard. Elige el tema (el guardado,
// o el del sistema), lo pone en <html data-tema> y lo recuerda en localStorage. El tema nuevo
// se abre en círculo desde el botón (boton-tema.css, ::view-transition).
export default function BotonTema() {
  const [oscuro, setOscuro] = useState(esOscuro)

  useLayoutEffect(() => {
    document.documentElement.dataset.tema = oscuro ? 'oscuro' : 'claro'
  }, [oscuro])

  const cambiar = (evento) => {
    const caja = evento.currentTarget.getBoundingClientRect()
    const raiz = document.documentElement.style
    raiz.setProperty('--x', `${caja.left + caja.width / 2}px`)
    raiz.setProperty('--y', `${caja.top + caja.height / 2}px`)

    const aplicar = () => {
      localStorage.setItem('tema', oscuro ? 'claro' : 'oscuro')
      flushSync(() => setOscuro(!oscuro))
    }
    if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      aplicar()
    } else {
      document.startViewTransition(aplicar)
    }
  }

  return (
    <button
      type="button"
      className="boton-tema"
      onClick={cambiar}
      aria-label={oscuro ? 'Activar modo claro' : 'Activar modo oscuro'}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {oscuro ? (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        ) : (
          <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
        )}
      </svg>
    </button>
  )
}
