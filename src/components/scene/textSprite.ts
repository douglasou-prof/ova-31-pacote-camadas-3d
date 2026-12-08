import * as THREE from 'three'

type LabelOptions = {
  color?: string
  bg?: string
  fontSize?: number
  radius?: number
  scale?: number
}

/** Cria um sprite com texto nítido (canvas) para usar dentro da cena 3D. */
export function makeLabel(text: string, opts: LabelOptions = {}) {
  const { color = '#0f172a', bg = 'rgba(255,255,255,0.94)', fontSize = 64, radius = 26, scale = 0.009 } = opts

  const measure = document.createElement('canvas').getContext('2d')!
  measure.font = `800 ${fontSize}px Inter, system-ui, sans-serif`
  const padding = fontSize * 0.55
  const width = Math.ceil(measure.measureText(text).width) + padding * 2
  const height = Math.ceil(fontSize * 1.45)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')!

  ctx.fillStyle = bg
  const r = Math.min(radius, height / 2)
  ctx.beginPath()
  ctx.moveTo(r, 0)
  ctx.lineTo(width - r, 0)
  ctx.quadraticCurveTo(width, 0, width, r)
  ctx.lineTo(width, height - r)
  ctx.quadraticCurveTo(width, height, width - r, height)
  ctx.lineTo(r, height)
  ctx.quadraticCurveTo(0, height, 0, height - r)
  ctx.lineTo(0, r)
  ctx.quadraticCurveTo(0, 0, r, 0)
  ctx.closePath()
  ctx.fill()

  ctx.font = `800 ${fontSize}px Inter, system-ui, sans-serif`
  ctx.fillStyle = color
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(text, width / 2, height / 2 + fontSize * 0.04)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 4

  const material = new THREE.SpriteMaterial({ map: texture, transparent: true, depthWrite: false })
  const sprite = new THREE.Sprite(material)
  sprite.scale.set(width * scale, height * scale, 1)
  sprite.userData.texture = texture
  return sprite
}
