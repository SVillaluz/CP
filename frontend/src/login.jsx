import { useEffect, useState } from 'react'
import './log.css'

const ESTADO = {
  cargando: 'Comprobando servicio',
  ok: 'Servicio operativo',
  error: 'Sin conexión con el servicio',
}

function Login() {
  const [correo, setCorreo] = useState('')
  const [clave, setClave] = useState('')
  const [verClave, setVerClave] = useState(false)
  const [aviso, setAviso] = useState('')
  const [servicio, setServicio] = useState('cargando')

  useEffect(() => {
    fetch('/api/saludo')
      .then((respuesta) => setServicio(respuesta.ok ? 'ok' : 'error'))
      .catch(() => setServicio('error'))
  }, [])

  const enviar = (evento) => {
    evento.preventDefault()
    // shortcut: el backend aún no tiene endpoint de autenticación, conectar POST /api/login cuando exista
    setAviso('El acceso real se activa cuando el servicio de autenticación esté conectado.')
  }

  return (
    <main className="log">
      <aside className="log__marca">
        <span className="log__logo">CP</span>

        <svg className="log__anillos" viewBox="0 0 600 600" aria-hidden="true">
          {[80, 160, 240, 320, 400, 480, 560].map((r) => (
            <circle key={r} cx="600" cy="600" r={r} />
          ))}
          <circle className="log__punto" cx="373" cy="373" r="8" />
        </svg>

        <h1 className="log__titulo">Tu espacio de trabajo, bajo control.</h1>

        <p className="log__estado" data-estado={servicio}>
          <span className="log__luz" aria-hidden="true" />
          {ESTADO[servicio]}
        </p>
      </aside>

      <section className="log__panel">
        <form className="log__form" onSubmit={enviar}>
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
          <div className="log__clave">
            <input
              id="clave"
              type={verClave ? 'text' : 'password'}
              autoComplete="current-password"
              minLength={8}
              value={clave}
              onChange={(e) => setClave(e.target.value)}
              required
            />
            <button
              type="button"
              aria-pressed={verClave}
              onClick={() => setVerClave((v) => !v)}
            >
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

          <button type="submit" className="log__enviar">
            Iniciar sesión
          </button>

          <p className="log__aviso" role="status">
            {aviso}
          </p>
        </form>

        <small className="log__pie">© 2026 CP</small>
      </section>
    </main>
  )
}

export default Login
