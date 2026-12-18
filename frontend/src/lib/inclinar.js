// Posición del ratón dentro de una tarjeta, de -0.5 a 0.5; el CSS (.menu__tarjeta) la convierte en inclinación 3D
export function inclinar(evento) {
  if (evento.pointerType !== 'mouse') return
  const tarjeta = evento.currentTarget
  const caja = tarjeta.getBoundingClientRect()
  tarjeta.style.setProperty('--rx', (evento.clientX - caja.left) / caja.width - 0.5)
  tarjeta.style.setProperty('--ry', (evento.clientY - caja.top) / caja.height - 0.5)
}

export function enderezar(evento) {
  evento.currentTarget.style.removeProperty('--rx')
  evento.currentTarget.style.removeProperty('--ry')
}
