import './logo.css'

// Contorno de boleto con una muesca semicircular a cada lado
export const BOLETO = 'M18 34H102a6 6 0 0 1 6 6V54a6 6 0 0 0 0 12V80a6 6 0 0 1-6 6H18a6 6 0 0 1-6-6V66a6 6 0 0 0 0-12V40a6 6 0 0 1 6-6Z'

// Logo con color: un boleto en movimiento (las rayas de velocidad de la izquierda) con el
// visto bueno que termina en la T adentro. Dice "boleto entregado" a primera vista.
// Cinco capas a distinta profundidad: siguen el puntero con las variables --px y --py
// (de -0.5 a 0.5) que ponga cualquier contenedor, y quietas si no hay ninguna.
// El color del boleto sale de --acento.
export function LogoBoleto({ className }) {
  return (
    <svg className={`logo ${className ?? ''}`} viewBox="0 0 140 120" aria-hidden="true">
      <path className="logo__capa logo__lineas" d="M6 48H26M14 60H26M8 72H26" />
      <g transform="translate(20 0)">
        <path className="logo__capa logo__eco" d={BOLETO} />
        <g className="logo__capa logo__boleto">
          <path className="logo__cuerpo" d={BOLETO} />
          <path className="logo__perforacion" d="M86 40V80" />
        </g>
        <path className="logo__capa logo__check" d="M30 62L44 76L66 44M52 44H80" />
      </g>
    </svg>
  )
}

// Icono y nombre juntos, para la esquina del panel negro
export default function Logo() {
  return (
    <div className="log__logo" role="img" aria-label="TiCkTon">
      <LogoBoleto className="log__logo-icono" />
      <span aria-hidden="true">TiCkTon</span>
    </div>
  )
}
