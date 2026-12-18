// Mascota de TiCkTon: un boleto amarillo con ojos grandes, brazos y piernas, dibujado a
// partir del bosquejo. Está quieta; solo cambia de pose según `estado`:
//   reposo   ojos normales
//   correo   mira hacia el formulario mientras se escribe el correo
//   clave    cierra los ojos mientras se escribe la contraseña
//   espia    con la contraseña visible, abre los ojos de par en par
// `children` se dibuja encima, en las coordenadas del SVG (la pantalla de carga le pone papeles).

import './mascota.css'

export default function Mascota({ estado, children }) {
  return (
    <svg className="mascota" data-estado={estado} viewBox="0 0 220 200" aria-hidden="true">
      <g className="mascota__todo">
        {/* Piernas */}
        <path className="mascota__pierna mascota__pierna--i" d="M84 150L78 170L58 160" />
        <path className="mascota__pierna mascota__pierna--d" d="M138 150L142 172L180 160" />

        {/* Brazo izquierdo con el puño */}
        <g className="mascota__brazo mascota__brazo--i">
          <path d="M60 112C42 106 30 118 31 134" />
          <circle className="mascota__mano" cx="32" cy="142" r="9" />
        </g>

        {/* Brazo derecho con el pulgar arriba */}
        <g className="mascota__brazo mascota__brazo--d">
          <path d="M160 118C174 122 184 114 186 102" />
          <circle className="mascota__mano" cx="188" cy="96" r="9" />
          <path className="mascota__pulgar" d="M184 90L184 76" />
        </g>

        {/* Cuerpo: el boleto, con el visto bueno-T y los puntos del troquel */}
        <rect className="mascota__cuerpo" x="60" y="92" width="100" height="58" rx="5" />
        <path className="mascota__marca" d="M72 120L84 134L106 102M92 102H124" />
        <g className="mascota__puntos">
          <circle cx="144" cy="108" r="3" />
          <circle cx="144" cy="120" r="3" />
          <circle cx="144" cy="134" r="3" />
        </g>

        {/* Ojos: cada uno es un óvalo con su pupila */}
        <g className="mascota__ojo">
          <ellipse className="mascota__globo" cx="88" cy="62" rx="13" ry="25" transform="rotate(-8 88 62)" />
          <circle className="mascota__pupila" cx="92" cy="68" r="4.5" />
        </g>
        <g className="mascota__ojo">
          <ellipse className="mascota__globo" cx="124" cy="58" rx="12" ry="23" transform="rotate(4 124 58)" />
          <circle className="mascota__pupila" cx="122" cy="54" r="4.5" />
        </g>

        {/* Cejas */}
        <path className="mascota__ceja mascota__ceja--i" d="M70 30Q80 22 96 24" />
        <path className="mascota__ceja mascota__ceja--d" d="M116 24Q132 20 142 32" />
      </g>
      {children}
    </svg>
  )
}
