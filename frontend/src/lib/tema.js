// Tema elegido: el guardado por el botón del login; si no hay, el del sistema
export const esOscuro = () => {
  const guardado = localStorage.getItem('tema')
  return guardado ? guardado === 'oscuro' : matchMedia('(prefers-color-scheme: dark)').matches
}
