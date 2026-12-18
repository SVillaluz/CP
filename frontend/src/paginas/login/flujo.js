// Tetraedros de Sierpinski (el fractal de Sierpinski en 3D) que bajan despacio por la curva
// en S del panel negro, como en el bosquejo, dando vueltas en el espacio, y colapsan en un
// punto abajo a la izquierda.
//
// La geometría se calcula una sola vez. En cada cuadro cada fractal se gira con su propia
// matriz de rotación, se proyecta con perspectiva, se ordena de lejos a cerca y se pinta
// cara por cara con una luz fija: eso es lo que le da el volumen. El estilo es de papel
// plegado: pocas tonalidades planas, color de papel y un pliegue fino entre caras.

const NIVELES = 3 // niveles de recursión: 4^3 = 64 tetraedros, 256 caras

// Tiempos, en segundos. Valores altos = movimiento lento.
const DURACION = 26 // lo que tarda un triángulo en recorrer toda la curva
const CADA = 5.2 // cada cuánto sale un triángulo nuevo (unos 5 a la vez en pantalla)

// Curva del bosquejo, en fracciones del ancho y el alto del panel negro:
// entra por arriba a la derecha, hace la S y cae por la izquierda hasta el punto final.
const PUNTOS = [
  [0.827, -0.08], [0.827, 0.119], [0.824, 0.285], [0.79, 0.4], [0.742, 0.506], [0.659, 0.585],
  [0.529, 0.573], [0.419, 0.475], [0.35, 0.475], [0.261, 0.522], [0.213, 0.665], [0.21, 0.9],
]

const VERTICES = [
  [1, 1, 1],
  [1, -1, -1],
  [-1, 1, -1],
  [-1, -1, 1],
]
const CARAS = [
  [0, 1, 2],
  [0, 3, 1],
  [0, 2, 3],
  [1, 3, 2],
]
const RADIO = Math.sqrt(3) // distancia del centro a un vértice; se divide para que el fractal quepa en radio 1
const LUZ = [-0.35, -0.55, 0.76] // hacia dónde mira la luz (ya casi unitaria)

// Papel crema y papel ámbar (el amarillo del boleto). Cada uno va de la cara en sombra a la
// iluminada en pocos escalones planos, como una figura de papel plegada.
const ESCALONES = 6
const papel = (sombra, luz, pliegue) => ({
  tonos: Array.from({ length: ESCALONES }, (_, i) => {
    const f = i / (ESCALONES - 1)
    return `rgb(${sombra.map((v, d) => Math.round(v + (luz[d] - v) * f)).join(',')})`
  }),
  pliegue,
})
const PAPELES = [
  papel([138, 130, 114], [255, 251, 240], 'rgba(60,48,28,0.32)'),
  papel([150, 100, 6], [255, 214, 70], 'rgba(90,50,0,0.35)'),
]

// Cada tetraedro hijo cuelga de un vértice del padre, a la mitad de tamaño. Devuelve las
// caras de los tetraedros del último nivel: vértices, normal hacia fuera y centro.
function crearGeometria() {
  const tetraedros = []
  const partir = (cx, cy, cz, s, nivel) => {
    if (nivel === 0) return tetraedros.push([cx, cy, cz, s])
    for (const [a, b, c] of VERTICES) partir(cx + (a * s) / 2, cy + (b * s) / 2, cz + (c * s) / 2, s / 2, nivel - 1)
  }
  partir(0, 0, 0, 1, NIVELES)

  const n = tetraedros.length * CARAS.length
  const puntos = new Float32Array(n * 9)
  const normales = new Float32Array(n * 3)
  const centros = new Float32Array(n * 3)
  let i = 0
  for (const [cx, cy, cz, s] of tetraedros) {
    for (const cara of CARAS) {
      const p = cara.map((k) => [
        (cx + s * VERTICES[k][0]) / RADIO,
        (cy + s * VERTICES[k][1]) / RADIO,
        (cz + s * VERTICES[k][2]) / RADIO,
      ])
      const [u, v] = [0, 1].map((k) => [p[k + 1][0] - p[0][0], p[k + 1][1] - p[0][1], p[k + 1][2] - p[0][2]])
      let nx = u[1] * v[2] - u[2] * v[1]
      let ny = u[2] * v[0] - u[0] * v[2]
      let nz = u[0] * v[1] - u[1] * v[0]
      const largo = Math.hypot(nx, ny, nz)
      const centro = [0, 1, 2].map((d) => (p[0][d] + p[1][d] + p[2][d]) / 3)
      // La normal tiene que apuntar hacia fuera del tetraedro
      const fuera = nx * (centro[0] - cx / RADIO) + ny * (centro[1] - cy / RADIO) + nz * (centro[2] - cz / RADIO)
      const signo = (fuera < 0 ? -1 : 1) / largo
      ;[nx, ny, nz] = [nx * signo, ny * signo, nz * signo]
      puntos.set(p.flat(), i * 9)
      normales.set([nx, ny, nz], i * 3)
      centros.set(centro, i * 3)
      i++
    }
  }
  return { n, puntos, normales, centros }
}

// Convierte los puntos de la curva en una línea suave (spline de Catmull-Rom) y calcula
// la longitud acumulada, para poder recorrerla a velocidad constante.
function crearRuta(puntos) {
  const linea = []
  const P = (i) => puntos[Math.max(0, Math.min(puntos.length - 1, i))]

  for (let i = 0; i < puntos.length - 1; i++) {
    const [p0, p1, p2, p3] = [P(i - 1), P(i), P(i + 1), P(i + 2)]
    for (let k = 0; k < 24; k++) {
      const t = k / 24
      const [t2, t3] = [t * t, t * t * t]
      linea.push(
        [0, 1].map(
          (d) =>
            0.5 *
            (2 * p1[d] +
              (-p0[d] + p2[d]) * t +
              (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 +
              (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3),
        ),
      )
    }
  }
  linea.push(puntos[puntos.length - 1])

  const acumulada = [0]
  for (let i = 1; i < linea.length; i++) {
    acumulada.push(acumulada[i - 1] + Math.hypot(linea[i][0] - linea[i - 1][0], linea[i][1] - linea[i - 1][1]))
  }
  return { linea, acumulada }
}

// Posición sobre la curva para un avance `p` entre 0 (inicio) y 1 (final)
function posicionEn(ruta, p) {
  const { linea, acumulada } = ruta
  const objetivo = p * acumulada[acumulada.length - 1]

  // Búsqueda binaria del tramo que contiene esa distancia
  let [a, b] = [0, acumulada.length - 1]
  while (b - a > 1) {
    const medio = (a + b) >> 1
    if (acumulada[medio] < objetivo) a = medio
    else b = medio
  }
  const f = (objetivo - acumulada[a]) / (acumulada[b] - acumulada[a] || 1)
  return [linea[a][0] + (linea[b][0] - linea[a][0]) * f, linea[a][1] + (linea[b][1] - linea[a][1]) * f]
}

// Arranca la animación sobre el lienzo. Devuelve la función que la detiene.
export function iniciarFlujo(lienzo) {
  const ctx = lienzo.getContext('2d')
  const geo = crearGeometria()
  // Cada fractal se pinta primero, opaco, en este lienzo aparte y después se pega con su
  // transparencia de una sola vez. Si la transparencia se aplicara cara por cara, las de
  // atrás se verían a través de las de delante y parecería de vidrio.
  const aparte = document.createElement('canvas')
  const pincel = aparte.getContext('2d')
  let lado = 0 // lado del lienzo aparte, en píxeles CSS
  const orden = [] // caras visibles de un fractal, reutilizado en cada cuadro
  const profundidad = new Float32Array(geo.n)
  const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)').matches

  let ancho = 0
  let alto = 0
  let escala = 1 // se ajusta al ancho del panel, para que en pantallas pequeñas no pese tanto
  let ruta = null
  let zonaTexto = null // rectángulo del título, en coordenadas del lienzo

  // Ajusta el lienzo al tamaño real del panel (y a pantallas de alta densidad)
  const medir = () => {
    const dpr = Math.min(devicePixelRatio || 1, 2)
    ancho = lienzo.clientWidth
    alto = lienzo.clientHeight
    lienzo.width = ancho * dpr
    lienzo.height = alto * dpr
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    ruta = crearRuta(PUNTOS.map(([x, y]) => [x * ancho, y * alto]))
    escala = Math.min(1.15, Math.max(0.55, ancho / 640))
    // Lo más grande que puede ser un fractal (tamaño máximo, con la perspectiva) cabe justo
    lado = Math.ceil(190 * escala * 1.15 * 1.25) + 8
    aparte.width = aparte.height = lado * dpr
    pincel.setTransform(dpr, 0, 0, dpr, 0, 0)

    // Se guarda dónde está el título para atenuar los triángulos que pasen por detrás
    const titulo = lienzo.parentElement.querySelector('.log__titulo')
    if (titulo) {
      const [t, base] = [titulo.getBoundingClientRect(), lienzo.getBoundingClientRect()]
      zonaTexto = { x0: t.left - base.left, x1: t.right - base.left, y0: t.top - base.top, y1: t.bottom - base.top }
    }
  }

  // Pinta un fractal con el centro en (x, y) y `unidad` píxeles de radio, girado en los tres ejes
  const pintarFractal = (x, y, unidad, ax, ay, az, tipo) => {
    pincel.clearRect(0, 0, lado, lado)
    const { tonos, pliegue } = PAPELES[tipo]
    const [sx, cx] = [Math.sin(ax), Math.cos(ax)]
    const [sy, cy] = [Math.sin(ay), Math.cos(ay)]
    const [sz, cz] = [Math.sin(az), Math.cos(az)]
    // Matriz de rotación Rz · Ry · Rx
    const m00 = cz * cy
    const m01 = cz * sy * sx - sz * cx
    const m02 = cz * sy * cx + sz * sx
    const m10 = sz * cy
    const m11 = sz * sy * sx + cz * cx
    const m12 = sz * sy * cx - cz * sx
    const m20 = -sy
    const m21 = cy * sx
    const m22 = cy * cx
    const { n, puntos, normales, centros } = geo

    // Solo las caras que miran a la cámara; se ordenan de lejos a cerca
    orden.length = 0
    for (let i = 0; i < n; i++) {
      const k = i * 3
      if (m20 * normales[k] + m21 * normales[k + 1] + m22 * normales[k + 2] <= 0.02) continue
      profundidad[i] = m20 * centros[k] + m21 * centros[k + 1] + m22 * centros[k + 2]
      orden.push(i)
    }
    orden.sort((a, b) => profundidad[a] - profundidad[b])

    pincel.lineWidth = 0.8
    pincel.lineJoin = 'round'
    pincel.strokeStyle = pliegue
    for (const i of orden) {
      const k = i * 3
      const [nx, ny, nz] = [normales[k], normales[k + 1], normales[k + 2]]
      // Luz sobre la cara girada: más clara cuanto más de frente a la luz
      const luz =
        (m00 * nx + m01 * ny + m02 * nz) * LUZ[0] + (m10 * nx + m11 * ny + m12 * nz) * LUZ[1] + (m20 * nx + m21 * ny + m22 * nz) * LUZ[2]
      // Las caras lejanas se oscurecen un poco, para reforzar la profundidad
      const fondo = 0.82 + 0.18 * profundidad[i]
      pincel.fillStyle = tonos[Math.min(ESCALONES - 1, Math.floor((0.22 + 0.78 * Math.max(0, luz)) * fondo * ESCALONES))]
      pincel.beginPath()
      for (let v = 0; v < 3; v++) {
        const j = i * 9 + v * 3
        const [px, py, pz] = [puntos[j], puntos[j + 1], puntos[j + 2]]
        const z = m20 * px + m21 * py + m22 * pz
        const f = 5 / (5 - z) // perspectiva
        const X = x + (m00 * px + m01 * py + m02 * pz) * f * unidad
        const Y = y + (m10 * px + m11 * py + m12 * pz) * f * unidad
        if (v === 0) pincel.moveTo(X, Y)
        else pincel.lineTo(X, Y)
      }
      pincel.closePath()
      pincel.fill()
      pincel.stroke()
    }
  }

  // Dibuja un cuadro. `segundos` es el tiempo de la animación.
  const dibujar = (segundos) => {
    ctx.clearRect(0, 0, ancho, alto)

    // Cada triángulo `n` nace en n * CADA y tarda DURACION en llegar
    const ultimo = Math.floor(segundos / CADA)
    const primero = ultimo - Math.ceil(DURACION / CADA) - 1

    for (let n = primero; n <= ultimo; n++) {
      const t = (segundos - n * CADA) / DURACION // avance de 0 a 1 (más de 1 = ya llegó)
      if (t < 0 || t > 1) continue

      const [x, y] = posicionEn(ruta, t)
      const aparece = Math.min(1, t / 0.06) // entra con un fundido corto
      const colapsa = t > 0.78 ? ((1 - t) / 0.22) ** 1.5 : 1 // en el último tramo se encoge hasta cero
      const variacion = 0.85 + 0.3 * Math.abs(Math.sin(n * 2.1)) // cada triángulo con su tamaño
      const tamano = 190 * escala * aparece * colapsa * variacion

      // Cada fractal da vueltas con sus propios ritmos en los tres ejes, y los ritmos se
      // mezclan con senos para que el giro sea irregular y no se repita. Al colapsar
      // gira más rápido, como un remolino.
      const remolino = t > 0.78 ? ((t - 0.78) / 0.22) ** 2 * 9 : 0
      const giroX = n * 1.3 + segundos * 0.35 + 0.9 * Math.sin(segundos * 0.23 + n) + remolino * 0.6
      const giroY = n * 2.1 + segundos * 0.52 + 0.7 * Math.sin(segundos * 0.31 + n * 1.7) + remolino
      const giroZ = n * 0.7 + segundos * 0.21 + 0.8 * Math.sin(segundos * 0.17 + n * 2.3) + remolino * 0.4

      // Sobre el texto del título el triángulo casi desaparece, para que el mensaje se lea;
      // al alejarse del texto recupera su brillo poco a poco
      let legibilidad = 1
      if (zonaTexto) {
        const dx = Math.max(zonaTexto.x0 - x, 0, x - zonaTexto.x1)
        const dy = Math.max(zonaTexto.y0 - y, 0, y - zonaTexto.y1)
        legibilidad = 0.16 + 0.84 * Math.min(1, Math.hypot(dx, dy) / (tamano * 0.7 + 1))
      }

      ctx.globalAlpha = aparece * (t > 0.92 ? (1 - t) / 0.08 : 1) * legibilidad
      pintarFractal(lado / 2, lado / 2, tamano / 2, giroX, giroY, giroZ, n % 3 === 0 ? 1 : 0) // uno de cada tres, ámbar
      ctx.drawImage(aparte, x - lado / 2, y - lado / 2, lado, lado)
    }
  }

  medir()
  const inicio = performance.now()
  let idAnimacion = 0

  // Bucle de animación. Se suma DURACION al tiempo para que, al cargar la página, la
  // curva ya tenga triángulos en camino en lugar de empezar vacía.
  const paso = (ahora) => {
    dibujar((ahora - inicio) / 1000 + DURACION)
    idAnimacion = requestAnimationFrame(paso)
  }

  // Si el panel cambia de tamaño, se recalcula la curva
  const observador = new ResizeObserver(() => {
    medir()
    if (sinMovimiento) dibujar(DURACION)
  })
  observador.observe(lienzo)

  // Con "reducir movimiento" activado se muestra un solo cuadro fijo
  if (sinMovimiento) dibujar(DURACION)
  else idAnimacion = requestAnimationFrame(paso)

  return () => {
    cancelAnimationFrame(idAnimacion)
    observador.disconnect()
  }
}
