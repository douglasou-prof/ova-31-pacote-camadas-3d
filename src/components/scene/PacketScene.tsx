import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { LAYERS, STEPS, type LayerId } from './steps'
import { makeLabel } from './textSprite'

export type PickedInfo = { titulo: string; texto: string }

type Props = {
  step: number
  guided: boolean
  resetSignal: number
  onPick: (info: PickedInfo | null) => void
}

const X_EMISSOR = -9
const X_DESTINO = 9
const Z_PACOTE = 1.6
const Y_CAMADA: Record<LayerId, number> = { app: 7.2, tcp: 5.4, ip: 3.6, eth: 1.8 }

const FOCO = {
  emissor: { target: new THREE.Vector3(-1.5, 4.7, 0), camera: new THREE.Vector3(-0.5, 12.5, 27) },
  meio: { target: new THREE.Vector3(0, 4.5, 0), camera: new THREE.Vector3(0, 13, 30) },
  destino: { target: new THREE.Vector3(1.5, 4.7, 0), camera: new THREE.Vector3(0.5, 12.5, 27) },
}

export function PacketScene({ step, guided, resetSignal, onPick }: Props) {
  const hostRef = useRef<HTMLDivElement>(null)
  const stepRef = useRef(step)
  const guidedRef = useRef(guided)
  const apiRef = useRef<{ reset: () => void } | null>(null)
  const pickRef = useRef(onPick)
  const resetRef = useRef(resetSignal)

  useEffect(() => {
    stepRef.current = step
  }, [step])

  useEffect(() => {
    guidedRef.current = guided
  }, [guided])

  useEffect(() => {
    pickRef.current = onPick
  }, [onPick])

  useEffect(() => {
    apiRef.current?.reset()
  }, [resetSignal])

  useEffect(() => {
    resetRef.current = resetSignal
  }, [resetSignal])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#0b1220')
    scene.fog = new THREE.Fog('#0b1220', 38, 78)

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 220)
    camera.position.set(0, 13, 30)

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.domElement.style.display = 'block'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.touchAction = 'none'
    host.appendChild(renderer.domElement)

    const controls = new OrbitControls(camera, renderer.domElement)
    controls.enableDamping = true
    controls.dampingFactor = 0.08
    controls.enablePan = false
    controls.minDistance = 9
    controls.maxDistance = 48
    controls.maxPolarAngle = Math.PI * 0.495
    controls.target.set(0, 4.2, 0)

    let userMoved = false
    const onStart = () => {
      userMoved = true
    }
    controls.addEventListener('start', onStart)

    scene.add(new THREE.HemisphereLight('#a5b8ff', '#0b1220', 1.15))
    const key = new THREE.DirectionalLight('#ffffff', 1.9)
    key.position.set(9, 18, 12)
    scene.add(key)
    const rim = new THREE.DirectionalLight('#7dd3fc', 0.7)
    rim.position.set(-12, 8, -10)
    scene.add(rim)

    const grid = new THREE.GridHelper(64, 64, '#1e3a5f', '#142238')
    ;(grid.material as THREE.Material).transparent = true
    ;(grid.material as THREE.Material).opacity = 0.55
    scene.add(grid)

    const pickables: THREE.Object3D[] = []
    const slabMats: Record<LayerId, THREE.MeshStandardMaterial> = {} as Record<LayerId, THREE.MeshStandardMaterial>

    const slabGeometry = new THREE.BoxGeometry(3.6, 0.9, 2.6)

    const montarHost = (x: number, nome: string) => {
      const base = new THREE.Mesh(
        new THREE.BoxGeometry(4.6, 0.5, 3.6),
        new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7, metalness: 0.2 }),
      )
      base.position.set(x, 0.85, 0)
      scene.add(base)

      const etiqueta = makeLabel(nome, { fontSize: 60, bg: 'rgba(15,23,42,0.92)', color: '#e2e8f0', scale: 0.011 })
      etiqueta.position.set(x, 0.35, 2.9)
      scene.add(etiqueta)

      ;(Object.keys(Y_CAMADA) as LayerId[]).forEach((id) => {
        const camada = LAYERS[id]
        const material = new THREE.MeshStandardMaterial({
          color: camada.cor,
          emissive: camada.cor,
          emissiveIntensity: 0.06,
          transparent: true,
          opacity: 0.9,
          roughness: 0.45,
          metalness: 0.1,
        })
        const slab = new THREE.Mesh(slabGeometry, material)
        slab.position.set(x, Y_CAMADA[id], 0)
        slab.userData.pick = {
          titulo: `${camada.nome} · ${camada.protocolo}`,
          texto: camada.resumo,
        }
        scene.add(slab)
        pickables.push(slab)
        if (x === X_EMISSOR) slabMats[id] = material

        const borda = new THREE.LineSegments(
          new THREE.EdgesGeometry(slabGeometry),
          new THREE.LineBasicMaterial({ color: '#f8fafc', transparent: true, opacity: 0.22 }),
        )
        borda.position.copy(slab.position)
        scene.add(borda)

        const rotulo = makeLabel(camada.nome, {
          fontSize: 42,
          bg: 'rgba(255,255,255,0)',
          color: '#0b1220',
          scale: 0.0095,
          radius: 8,
        })
        rotulo.position.set(x - 0.5, Y_CAMADA[id] - 0.18, 1.34)
        scene.add(rotulo)
      })
    }

    montarHost(X_EMISSOR, 'Notebook da Ana')
    montarHost(X_DESTINO, 'Servidor do IFPR')

    // Roteador
    const router = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 1.0, 1.8),
      new THREE.MeshStandardMaterial({ color: '#475569', emissive: '#0ea5e9', emissiveIntensity: 0.05, roughness: 0.5, metalness: 0.35 }),
    )
    router.position.set(0, 1.9, 0)
    router.userData.pick = {
      titulo: 'Roteador',
      texto:
        'Recebe o quadro, retira o cabeçalho Ethernet, examina o endereço IP de destino e consulta a tabela de rotas para escolher a próxima interface. Depois monta um novo quadro para o próximo trecho.',
    }
    scene.add(router)
    pickables.push(router)

    for (const dx of [-0.7, 0.7]) {
      const antena = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.045, 1.1, 10),
        new THREE.MeshStandardMaterial({ color: '#94a3b8', metalness: 0.6, roughness: 0.3 }),
      )
      antena.position.set(dx, 2.95, -0.3)
      antena.rotation.z = dx * 0.18
      scene.add(antena)
    }

    const rotuloRouter = makeLabel('Roteador', { fontSize: 56, bg: 'rgba(15,23,42,0.9)', color: '#7dd3fc', scale: 0.011 })
    rotuloRouter.position.set(0, 4.5, 0)
    scene.add(rotuloRouter)

    // Cabos
    const caboMat = new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.6, metalness: 0.4 })
    const cabo = (x1: number, x2: number) => {
      const curva = new THREE.LineCurve3(new THREE.Vector3(x1, 1.9, Z_PACOTE), new THREE.Vector3(x2, 1.9, Z_PACOTE))
      const tubo = new THREE.Mesh(new THREE.TubeGeometry(curva, 8, 0.06, 8, false), caboMat)
      scene.add(tubo)
    }
    cabo(-7.2, -1.2)
    cabo(1.2, 7.2)

    // Fluxo de dados (pontinhos correndo pelos cabos)
    const pontos: THREE.Mesh[] = []
    const pontoGeo = new THREE.SphereGeometry(0.08, 10, 10)
    const pontoMat = new THREE.MeshBasicMaterial({ color: '#7dd3fc', transparent: true, opacity: 0.75 })
    for (let i = 0; i < 12; i++) {
      const ponto = new THREE.Mesh(pontoGeo, pontoMat)
      ponto.userData.fase = i / 12
      scene.add(ponto)
      pontos.push(ponto)
    }

    // Pacote
    const pacote = new THREE.Group()
    pacote.scale.setScalar(1.3)
    scene.add(pacote)

    const mensagem = new THREE.Mesh(
      new THREE.BoxGeometry(1.05, 1.05, 1.05),
      new THREE.MeshStandardMaterial({ color: '#fff7ed', emissive: '#f59e0b', emissiveIntensity: 0.18, roughness: 0.3 }),
    )
    pacote.add(mensagem)

    const mensagemBorda = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(1.05, 1.05, 1.05)),
      new THREE.LineBasicMaterial({ color: '#b45309', transparent: true, opacity: 0.85 }),
    )
    pacote.add(mensagemBorda)

    const rotuloMensagem = makeLabel('GET /index.html', {
      fontSize: 34,
      bg: 'rgba(251,191,36,0.95)',
      color: '#451a03',
      scale: 0.009,
    })
    rotuloMensagem.position.set(0, 0.95, 0)
    pacote.add(rotuloMensagem)

    const headers: Record<'tcp' | 'ip' | 'eth', THREE.Mesh> = {} as Record<'tcp' | 'ip' | 'eth', THREE.Mesh>
    const headerLabels: Record<'tcp' | 'ip' | 'eth', THREE.Sprite> = {} as Record<'tcp' | 'ip' | 'eth', THREE.Sprite>
    const headerMats: Record<'tcp' | 'ip' | 'eth', THREE.MeshStandardMaterial> = {} as Record<
      'tcp' | 'ip' | 'eth',
      THREE.MeshStandardMaterial
    >

    const montarHeader = (id: 'tcp' | 'ip' | 'eth', y: number, size: number, altura: number) => {
      const material = new THREE.MeshStandardMaterial({
        color: LAYERS[id].cor,
        emissive: LAYERS[id].cor,
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0,
        roughness: 0.4,
      })
      const caixa = new THREE.Mesh(new THREE.BoxGeometry(size, altura, size), material)
      caixa.position.y = y
      caixa.visible = false
      pacote.add(caixa)
      headers[id] = caixa
      headerMats[id] = material

      const rotulo = makeLabel(id === 'eth' ? 'ETH' : id.toUpperCase(), {
        fontSize: 40,
        bg: 'rgba(15,23,42,0.92)',
        color: LAYERS[id].cor,
        scale: 0.009,
      })
      rotulo.position.set(size / 2 + 0.5, y, 0)
      rotulo.material.opacity = 0
      rotulo.visible = false
      pacote.add(rotulo)
      headerLabels[id] = rotulo
    }

    montarHeader('tcp', -0.62, 1.08, 0.2)
    montarHeader('ip', -0.82, 1.18, 0.18)
    montarHeader('eth', -1.0, 1.34, 0.14)

    const resposta = makeLabel('200 OK · página entregue', {
      fontSize: 44,
      bg: 'rgba(16,185,129,0.95)',
      color: '#052e16',
      scale: 0.011,
    })
    resposta.position.set(X_DESTINO, 10.1, Z_PACOTE)
    resposta.visible = false
    scene.add(resposta)

    const setOpacity = (material: THREE.Material & { opacity: number }, value: number) => {
      material.opacity += (value - material.opacity) * 0.18
    }

    const alvo = new THREE.Vector3(...STEPS[0].pos)
    pacote.position.copy(alvo)

    // Interação por clique
    const raycaster = new THREE.Raycaster()
    const pointer = new THREE.Vector2()
    let downX = 0
    let downY = 0

    const onPointerDown = (event: PointerEvent) => {
      downX = event.clientX
      downY = event.clientY
    }
    const onPointerUp = (event: PointerEvent) => {
      if (Math.abs(event.clientX - downX) > 6 || Math.abs(event.clientY - downY) > 6) return
      const rect = renderer.domElement.getBoundingClientRect()
      pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1
      pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1
      raycaster.setFromCamera(pointer, camera)
      const hits = raycaster.intersectObjects(pickables, false)
      const info = hits[0]?.object.userData.pick as PickedInfo | undefined
      pickRef.current(info ?? null)
    }
    renderer.domElement.addEventListener('pointerdown', onPointerDown)
    renderer.domElement.addEventListener('pointerup', onPointerUp)

    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(host)

    const clock = new THREE.Clock()
    let frame = 0
    const alvoCamera = new THREE.Vector3(0, 13, 30)
    const alvoFoco = new THREE.Vector3(0, 4.2, 0)

    const animar = () => {
      frame = requestAnimationFrame(animar)
      const tempo = clock.getElapsedTime()
      const atual = STEPS[stepRef.current] ?? STEPS[0]

      alvo.set(...atual.pos)
      pacote.position.lerp(alvo, 0.09)
      pacote.rotation.y = Math.sin(tempo * 0.8) * 0.25
      pacote.position.y += Math.sin(tempo * 2.2) * 0.015

      for (const id of ['tcp', 'ip', 'eth'] as const) {
        const alvoOpacidade = atual.headers.includes(id) ? 1 : 0
        setOpacity(headerMats[id], alvoOpacidade)
        const visivel = headerMats[id].opacity > 0.03
        headers[id].visible = visivel
        headerLabels[id].visible = visivel
        headerLabels[id].material.opacity = headerMats[id].opacity
      }

      for (const id of Object.keys(slabMats) as LayerId[]) {
        const ativo = atual.layer === id
        const material = slabMats[id]
        const desejado = ativo ? 0.55 + Math.sin(tempo * 4) * 0.18 : 0.06
        material.emissiveIntensity += (desejado - material.emissiveIntensity) * 0.15
      }

      const routerMaterial = router.material as THREE.MeshStandardMaterial
      const alvoRouter = atual.layer === 'router' ? 0.6 + Math.sin(tempo * 5) * 0.2 : 0.05
      routerMaterial.emissiveIntensity += (alvoRouter - routerMaterial.emissiveIntensity) * 0.15

      resposta.visible = stepRef.current >= 10

      pontos.forEach((ponto, indice) => {
        const fase = (tempo * 0.35 + ponto.userData.fase) % 1
        const lado = indice % 2 === 0 ? 1 : -1
        const x = lado === 1 ? -7.2 + fase * 6 : 7.2 - fase * 6
        ponto.position.set(x, 1.9, Z_PACOTE)
        const ativo = atual.layer === 'cabo' ? 0.95 : 0.35
        pontoMat.opacity = ativo
      })

      if (guidedRef.current && !userMoved) {
        const foco = FOCO[atual.foco]
        alvoFoco.copy(foco.target)
        alvoCamera.copy(foco.camera)
        camera.position.lerp(alvoCamera, 0.035)
        controls.target.lerp(alvoFoco, 0.05)
      }
      controls.update()
      renderer.render(scene, camera)
    }
    animar()

    apiRef.current = {
      reset: () => {
        userMoved = false
        camera.position.set(0, 13, 30)
        controls.target.set(0, 4.2, 0)
        controls.update()
      },
    }

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      controls.removeEventListener('start', onStart)
      controls.dispose()
      renderer.domElement.removeEventListener('pointerdown', onPointerDown)
      renderer.domElement.removeEventListener('pointerup', onPointerUp)
      scene.traverse((objeto) => {
        const malha = objeto as THREE.Mesh
        if (malha.geometry) malha.geometry.dispose()
        const material = (malha as THREE.Mesh).material as THREE.Material | THREE.Material[] | undefined
        const lista = Array.isArray(material) ? material : material ? [material] : []
        lista.forEach((item) => {
          const comMapa = item as THREE.MeshStandardMaterial
          comMapa.map?.dispose()
          item.dispose()
        })
      })
      renderer.dispose()
      renderer.domElement.remove()
      apiRef.current = null
    }
  }, [])

  return <div ref={hostRef} className="h-full w-full" aria-label="Cena 3D animada da viagem do pacote pelas camadas da rede" />
}
