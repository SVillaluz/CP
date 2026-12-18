import { useEffect, useState } from 'react'
import Mascota from '../mascota/mascota.jsx'
import './carga.css'

// Pantalla de inicio de la app: la mascota corre en el sitio con una torre de papeles en la
// cabeza que se le va deshojando. Cada hoja suelta hace una de tres cosas: sale volando hacia
// arriba, se pierde hacia atrás o cae al suelo y se va con la cinta. Además se le cruzan
// obstáculos de papel (los salta) y una hoja le da un golpe en la cara. Se muestra un rato fijo
// (no espera a nada real: la app aún no carga datos) y se desvanece sola.
// Sale al abrir la app y también al iniciar sesión: el login lanza el evento 'entrar', la
// pantalla lo tapa todo y, ya tapado, el login cambia al dashboard; al irse, lo deja a la vista.
const ESPERA = 2800
const ESPERA_ENTRAR = 2400
const SALIDA = 400

// Torre de hojas: cada una con su desvío y su giro para que parezca a punto de caerse
const TORRE = [
  { x: 74, w: 72, giro: -3 },
  { x: 78, w: 66, giro: 4 },
  { x: 72, w: 74, giro: -2 },
  { x: 80, w: 64, giro: 5 },
  { x: 76, w: 70, giro: -4 },
]

// Hojas sueltas. El resto de dividir i entre 3 decide su destino: 0 cae al suelo (y es un
// boleto amarillo), 1 sube volando, 2 se pierde hacia atrás
const VUELAN = [0, 1, 2, 3, 4, 5, 6]
const DESTINO = ['cae', 'sube', 'atras']

// Hoja de papel con la esquina doblada y tres renglones, centrada en el origen
const HOJA = 'M-13-17H5l8 8V17H-13Z'
const RENGLONES = 'M-7-3H7M-7 4H7M-7 11H1'

export default function Carga() {
  const [fase, setFase] = useState('dentro') // 'dentro', 'saliendo' o 'fuera'
  const [entrando, setEntrando] = useState(false) // false al abrir la app, true al iniciar sesión

  useEffect(() => {
    const entrar = () => {
      setEntrando(true)
      setFase('dentro')
    }
    addEventListener('entrar', entrar)
    return () => removeEventListener('entrar', entrar)
  }, [])

  useEffect(() => {
    if (fase !== 'dentro') return
    const salir = setTimeout(() => setFase('saliendo'), entrando ? ESPERA_ENTRAR : ESPERA)
    return () => clearTimeout(salir)
  }, [fase, entrando])

  useEffect(() => {
    if (fase !== 'saliendo') return
    const quitar = setTimeout(() => setFase('fuera'), SALIDA)
    return () => clearTimeout(quitar)
  }, [fase])

  if (fase === 'fuera') return null

  return (
    <div
      className="carga"
      data-entrando={entrando || undefined}
      data-saliendo={fase === 'saliendo' || undefined}
      role="status"
      aria-label="Cargando TiCkTon"
    >
      <Mascota estado="carrera">
        {/* Suelo: la cinta de correr, y en él los obstáculos que vienen de frente */}
        <line className="carga__suelo" x1="-170" x2="390" y1="179" y2="179" />
        <g transform="translate(0 176)">
          <g className="carga__obstaculo">
            <rect x="-28" y="-10" width="56" height="10" rx="2" />
            <rect x="-22" y="-20" width="46" height="10" rx="2" />
            <rect x="-25" y="-30" width="50" height="10" rx="2" />
          </g>
          <g className="carga__obstaculo carga__obstaculo--bola">
            <circle cx="0" cy="-17" r="16" />
            <path d="M-9-20L0-11L8-24" />
          </g>
        </g>

        <g className="carga__rayas">
          <path d="M20 96H-30M30 122H-40M24 148H-24" />
        </g>

        <g className="carga__pila">
          {TORRE.map((h, i) => (
            <rect
              key={i}
              className={`carga__hoja${i === TORRE.length - 1 ? ' carga__hoja--boleto' : ''}`}
              x={h.x}
              y={4 - i * 12}
              width={h.w}
              height="14"
              rx="3"
              transform={`rotate(${h.giro} 110 ${11 - i * 12})`}
            />
          ))}
        </g>

        {VUELAN.map((i) => (
          <g key={i} transform="translate(112 -34)">
            <g className={`carga__vuelo carga__vuelo--${DESTINO[i % 3]}`} style={{ '--i': i }}>
              <g className={`carga__giro carga__giro--${DESTINO[i % 3]}${i % 3 === 0 ? ' carga__giro--boleto' : ''}`} style={{ '--i': i }}>
                <path d={HOJA} />
                <path d={RENGLONES} />
              </g>
            </g>
          </g>
        ))}

        {/* Hoja que se le pega a la cara: llega de frente, la tapa y se despega */}
        <g transform="translate(106 58)">
          <g className="carga__cara">
            <path d={HOJA} />
            <path d={RENGLONES} />
          </g>
        </g>
      </Mascota>

      <p className="carga__texto">{entrando ? 'Abriendo tu cuenta' : 'Reuniendo tus boletos'}</p>
    </div>
  )
}
