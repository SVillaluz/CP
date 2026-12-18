import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { iniciarFlujo } from './flujo.js'
import BotonTema from '../../componentes/boton-tema/boton-tema.jsx'
import Logo from '../../componentes/logo/logo.jsx'
import Mascota from '../../componentes/mascota/mascota.jsx'
import './login.css'

// Letras del título en bloques: 5 filas por letra, "#" es un bloque. Solo están las que
// usa el mensaje; si cambia el texto, hay que añadir las letras nuevas.
const GLIFOS = {
  A: ['.###.', '#...#', '#####', '#...#', '#...#'],
  C: ['.####', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '####.', '#....', '#####'],
  I: ['#####', '..#..', '..#..', '..#..', '#####'],
  K: ['#...#', '#..#.', '###..', '#..#.', '#...#'],
  M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '####.', '#....', '#....'],
  R: ['####.', '#...#', '####.', '#..#.', '#...#'],
  S: ['.####', '#....', '.###.', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '.###.'],
  X: ['#...#', '.#.#.', '..#..', '.#.#.', '#...#'],
  '.': ['.', '.', '.', '.', '#'],
  ' ': ['..', '..', '..', '..', '..'],
}

// Convierte una línea de texto en 5 filas de bloques: cada punto son dos caracteres para
// que el píxel salga cuadrado, y entre letras queda un píxel vacío
const aBloques = (texto) =>
  [0, 1, 2, 3, 4]
    .map((fila) =>
      [...texto]
        .map((letra) => [...GLIFOS[letra][fila]].map((p) => (p === '#' ? '██' : '  ')).join(''))
        .join('  ')
        .trimEnd(),
    )
    .join('\n')

// El mensaje: "Conectando experiencias en menos de un Tick". La última línea lleva el acento.
const LINEAS_TITULO = ['CONECTANDO', 'EXPERIENCIAS', 'EN MENOS DE', 'UN TICK.'].map(aBloques)
// Ancho de la línea más larga, para que el tamaño de letra la haga caber en el panel
const COLUMNAS_TITULO = Math.max(...LINEAS_TITULO.flatMap((l) => l.split('\n').map((f) => f.length)))

// Cuadros del ojo: abierto, entornado, cerrado
const OJO = [
  'M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  'M2 12s3.6-2 10-2 10 2 10 2-3.6 6.5-10 6.5S2 12 2 12Z M15 10.2a3 3 0 1 1-6 0',
  'M2 10c2.500 3.800 6 6 10 6s7.500-2.200 10-6 M12 16v3 M6.500 14.400 5 17 M17.500 14.400 19 17',
]

function Login() {
  const navigate = useNavigate()
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [cuadro, setCuadro] = useState(0)
  const [barrido, setBarrido] = useState(false)
  const [entrando, setEntrando] = useState(false) // ya se envió el formulario
  const [foco, setFoco] = useState('') // campo que tiene el foco: 'correo', 'clave' o ''

  // El ojo avanza un cuadro cada 140 ms; el texto se desvanece mientras tanto
  const meta = verClave ? OJO.length - 1 : 0
  const fundido = cuadro !== meta
  // El campo cambia de puntos a texto (y viceversa) cuando ya es invisible
  const legible = fundido ? !verClave : verClave

  useEffect(() => {
    if (cuadro === meta) return
    const espera = setTimeout(() => setCuadro(cuadro + Math.sign(meta - cuadro)), 140)
    return () => clearTimeout(espera)
  }, [cuadro, meta])

  // Salida (280 ms) + entrada (280 ms) de las letras; después vuelve el texto nativo
  useEffect(() => {
    if (!barrido) return
    const espera = setTimeout(() => setBarrido(false), 580)
    return () => clearTimeout(espera)
  }, [barrido, verClave])

  // Posición del cursor en el panel, de -0.5 a 0.5; CSS mueve las capas sin re-renderizar
  const moverCapas = (evento) => {
    const panel = evento.currentTarget
    const caja = panel.getBoundingClientRect()
    panel.style.setProperty('--px', (evento.clientX - caja.left) / caja.width - 0.5)
    panel.style.setProperty('--py', (evento.clientY - caja.top) / caja.height - 0.5)
  }

  const soltarCapas = (evento) => {
    evento.currentTarget.style.removeProperty('--px')
    evento.currentTarget.style.removeProperty('--py')
  }

  const enviar = (evento) => {
    evento.preventDefault()
    // shortcut: el backend aún no tiene endpoint de autenticación, conectar POST /api/login cuando exista
    sessionStorage.setItem('correo', correo)
    // La pantalla de carga (carga.jsx) lo tapa todo; ya tapado, se cambia de página
    setEntrando(true)
    dispatchEvent(new Event('entrar'))
  }

  useEffect(() => {
    if (!entrando) return
    const espera = setTimeout(() => navigate('/dashboard'), 1200)
    return () => clearTimeout(espera)
  }, [entrando, navigate])

  // La mascota reacciona al campo con foco
  const estadoMascota = foco === 'clave' ? (verClave ? 'espia' : 'clave') : foco || 'reposo'

  const flujo = useRef(null)
  useEffect(() => iniciarFlujo(flujo.current), [])

  return (
    <>
    <main className="log">
      <aside className="log__marca" onPointerMove={moverCapas} onPointerLeave={soltarCapas}>
        <Logo />

        <svg className="log__anillos" viewBox="0 0 600 600" aria-hidden="true">
          {[80, 160, 240, 320, 400, 480, 560].map((r) => (
            <circle key={r} cx="600" cy="600" r={r} />
          ))}
        </svg>

        {/* Fractales que bajan por la curva del bosquejo y colapsan abajo a la izquierda */}
        <canvas ref={flujo} className="log__flujo" aria-hidden="true" />

        <h1
          className="log__titulo"
          aria-label="Conectando experiencias en menos de un Tick."
          style={{ '--cols': COLUMNAS_TITULO }}
        >
          <pre aria-hidden="true">
            {LINEAS_TITULO.slice(0, -1).join('\n\n')}
            {'\n\n'}
            <span className="log__tick">{LINEAS_TITULO.at(-1)}</span>
          </pre>
        </h1>
      </aside>

      <section className="log__panel">
        <BotonTema />

        <div className="log__escena">
        <form
          className="log__form"
          onSubmit={enviar}
          onFocus={(e) => setFoco(["correo", "clave"].includes(e.target.id) ? e.target.id : "")}
          onBlur={() => setFoco("")}
        >
          <h2>Iniciar sesión</h2>
          <p className="log__ayuda">Usa tu correo corporativo para continuar.</p>

          <label htmlFor="correo">Correo corporativo</label>
          <input
            id="correo"
            type="email"
            autoComplete="username"
            placeholder="nombre@empresa.com"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />

          <label htmlFor="clave">Contraseña</label>
          <div className="log__clave" data-fundido={barrido || undefined}>
            <input
              id="clave"
              type={legible ? 'text' : 'password'}
              autoComplete="current-password"
              minLength={8}
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              required
            />
            {barrido && (
              // Copia visual: un <input> no permite animar sus caracteres uno a uno
              <span
                key={fundido ? 'sale' : 'entra'}
                className={`log__letras log__letras--${fundido ? 'sale' : 'entra'}`}
                style={{ '--paso': `${180 / Math.max(clave.length - 1, 1)}ms` }}
                aria-hidden="true"
              >
                {[...clave].map((letra, i, todas) => (
                  // Mostrar barre hacia delante; ocultar, hacia atrás
                  <span key={i} style={{ '--i': verClave ? i : todas.length - 1 - i }}>
                    {legible ? letra : '\u2022'}
                  </span>
                ))}
              </span>
            )}
            <button
              type="button"
              aria-pressed={verClave}
              onClick={() => {
                setVerClave((v) => !v)
                setBarrido(clave !== '')
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d={OJO[cuadro]} />
              </svg>
              {verClave ? 'Ocultar' : 'Mostrar'}
            </button>
          </div>

          <div className="log__fila">
            <label className="log__check">
              <input type="checkbox" />
              Mantener sesión iniciada
            </label>
            <a href="#recuperar">¿Olvidaste tu contraseña?</a>
          </div>

          <button type="submit" className="log__enviar" disabled={entrando}>
            Iniciar sesión
          </button>
        </form>
        </div>

        <small className="log__pie">© 2026 CP</small>
      </section>

    </main>
    <Mascota estado={estadoMascota} />
    </>
  )
}

export default Login
