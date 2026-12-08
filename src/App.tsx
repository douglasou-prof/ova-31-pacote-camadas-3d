import { useCallback, useEffect, useMemo, useState } from 'react'
import {
  Camera,
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Gauge,
  Layers,
  Lightbulb,
  MousePointerClick,
  Pause,
  Play,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { Layout } from './components/Layout'
import {
  Card,
  Feedback,
  GhostButton,
  Hint,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
  StatBox,
} from './components/ui'
import { PacketScene, type PickedInfo } from './components/scene/PacketScene'
import { LAYERS, QUIZ, STEPS, type LayerId } from './components/scene/steps'
import { ovaConfig } from './ova.config'

const TOTAL = STEPS.length

export default function App() {
  const [step, setStep] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [speed, setSpeed] = useState(1)
  const [guided, setGuided] = useState(true)
  const [resetSignal, setResetSignal] = useState(0)
  const [picked, setPicked] = useState<PickedInfo | null>(null)
  const [visited, setVisited] = useState<number[]>([0])
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null])
  const [checked, setChecked] = useState(false)
  const [finished, setFinished] = useState(false)

  const atual = STEPS[step]
  const ultimo = step === TOTAL - 1

  const irPara = useCallback((indice: number) => {
    const destino = Math.max(0, Math.min(TOTAL - 1, indice))
    setStep(destino)
    setVisited((anterior) => (anterior.includes(destino) ? anterior : [...anterior, destino]))
  }, [])

  useEffect(() => {
    if (!playing) return
    const intervalo = window.setInterval(() => {
      setStep((valor) => {
        if (valor >= TOTAL - 1) {
          setPlaying(false)
          return valor
        }
        const proximo = valor + 1
        setVisited((anterior) => (anterior.includes(proximo) ? anterior : [...anterior, proximo]))
        return proximo
      })
    }, 3600 / speed)
    return () => window.clearInterval(intervalo)
  }, [playing, speed])

  useEffect(() => {
    if (ultimo && !finished) setFinished(true)
  }, [ultimo, finished])

  const acertos = useMemo(
    () => QUIZ.reduce((total, pergunta, indice) => (answers[indice] === pergunta.correta ? total + 1 : total), 0),
    [answers],
  )

  const score = (finished ? 20 : 0) + (checked ? acertos * 10 : 0)

  const reiniciar = () => {
    setStep(0)
    setPlaying(false)
    setVisited([0])
    setAnswers([null, null, null])
    setChecked(false)
    setFinished(false)
    setPicked(null)
    setResetSignal((valor) => valor + 1)
  }

  const escolher = (indice: number, opcao: number) => {
    if (checked) return
    setAnswers((anterior) => anterior.map((valor, i) => (i === indice ? opcao : valor)))
  }

  const aoSelecionar = useCallback((info: PickedInfo | null) => setPicked(info), [])

  const completas = answers.every((valor) => valor !== null)

  return (
    <Layout>
      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">Bloco C · Redes de Computadores</span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={50} />
          <span className="chip bg-slate-100 text-slate-700">
            <Layers size={13} aria-hidden="true" /> {visited.length}/{TOTAL} passos vistos
          </span>
          <RestartButton onClick={reiniciar} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-4">
          <Card className="overflow-hidden !p-0">
            <div className="relative h-[380px] w-full bg-[#0b1220] sm:h-[520px]">
              <PacketScene step={step} guided={guided} resetSignal={resetSignal} onPick={aoSelecionar} />

              <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-slate-900/80 px-3 py-1 text-[11px] font-extrabold text-sky-300 ring-1 ring-sky-500/30 backdrop-blur">
                  Passo {step + 1} de {TOTAL} · {atual.camada}
                </span>
                <span className="hidden rounded-full bg-slate-900/70 px-3 py-1 text-[11px] font-bold text-slate-300 ring-1 ring-slate-600/40 backdrop-blur sm:inline-flex">
                  <MousePointerClick size={12} className="mr-1" aria-hidden="true" /> clique nas camadas
                </span>
              </div>

              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0b1220] via-[#0b1220]/85 to-transparent px-3 pb-3 pt-8">
                <div className="flex flex-wrap items-center gap-2">
                  <PrimaryButton
                    onClick={() => {
                      if (playing) {
                        setPlaying(false)
                        return
                      }
                      if (ultimo) irPara(0)
                      setPlaying(true)
                    }}
                    className="!px-3 !py-2 !text-xs"
                  >
                    {playing ? <Pause size={15} aria-hidden="true" /> : <Play size={15} aria-hidden="true" />}
                    {playing ? 'Pausar' : ultimo ? 'Reexibir' : 'Animar'}
                  </PrimaryButton>
                  <GhostButton
                    onClick={() => {
                      setPlaying(false)
                      irPara(step - 1)
                    }}
                    disabled={step === 0}
                    aria-label="Passo anterior"
                    className="!border-slate-600 !bg-slate-800 !px-2.5 !py-2 !text-slate-200 hover:!bg-slate-700 hover:!text-white"
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                  </GhostButton>
                  <GhostButton
                    onClick={() => {
                      setPlaying(false)
                      irPara(step + 1)
                    }}
                    disabled={ultimo}
                    aria-label="Próximo passo"
                    className="!border-slate-600 !bg-slate-800 !px-2.5 !py-2 !text-slate-200 hover:!bg-slate-700 hover:!text-white"
                  >
                    <ChevronRight size={16} aria-hidden="true" />
                  </GhostButton>

                  <label className="ml-auto inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800/90 px-2.5 py-2 text-[11px] font-bold text-slate-200">
                    <Gauge size={14} aria-hidden="true" />
                    <span className="sr-only">Velocidade da animação</span>
                    <select
                      value={speed}
                      onChange={(event) => setSpeed(Number(event.target.value))}
                      className="bg-transparent text-[11px] font-bold text-white outline-none"
                    >
                      <option value={0.5}>0,5x</option>
                      <option value={1}>1x</option>
                      <option value={1.75}>1,75x</option>
                    </select>
                  </label>

                  <button
                    type="button"
                    onClick={() => setGuided((valor) => !valor)}
                    aria-pressed={guided}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-2 text-[11px] font-bold transition ${
                      guided
                        ? 'border-sky-400/60 bg-sky-500/20 text-sky-200'
                        : 'border-slate-600 bg-slate-800 text-slate-300'
                    }`}
                  >
                    {guided ? <Eye size={14} aria-hidden="true" /> : <EyeOff size={14} aria-hidden="true" />}
                    Câmera guiada
                  </button>

                  <button
                    type="button"
                    onClick={() => setResetSignal((valor) => valor + 1)}
                    aria-label="Centralizar câmera"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-600 bg-slate-800 px-2.5 py-2 text-[11px] font-bold text-slate-200 transition hover:bg-slate-700"
                  >
                    <Camera size={14} aria-hidden="true" /> Centralizar
                  </button>
                </div>

                <input
                  type="range"
                  min={0}
                  max={TOTAL - 1}
                  value={step}
                  onChange={(event) => {
                    setPlaying(false)
                    irPara(Number(event.target.value))
                  }}
                  aria-label="Passo da animação"
                  className="mt-3 w-full accent-sky-400"
                />
              </div>
            </div>

            {picked ? (
              <div className="flex items-start gap-3 border-t border-slate-200 bg-slate-50 px-4 py-3">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-brand-100 text-brand-700">
                  <Sparkles size={16} aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-slate-900">{picked.titulo}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{picked.texto}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setPicked(null)}
                  aria-label="Fechar informação"
                  className="ml-auto shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-200 hover:text-slate-700"
                >
                  ✕
                </button>
              </div>
            ) : null}
          </Card>

          <Card>
            <SectionTitle icon={<Layers size={18} />} title="Mapa da viagem" hint="Clique para voltar a qualquer passo" />
            <div className="flex flex-wrap gap-2">
              {STEPS.map((item, indice) => (
                <button
                  key={item.titulo}
                  type="button"
                  onClick={() => {
                    setPlaying(false)
                    irPara(indice)
                  }}
                  aria-current={indice === step ? 'step' : undefined}
                  className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                    indice === step
                      ? 'bg-brand-600 text-white shadow-lift'
                      : visited.includes(indice)
                        ? 'bg-brand-50 text-brand-700 hover:bg-brand-100'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {String(indice + 1).padStart(2, '0')} · {item.camada}
                </button>
              ))}
            </div>
            <div className="mt-4">
              <Progress value={visited.length} max={TOTAL} label="Passos explorados" />
            </div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="chip bg-brand-50 text-brand-700">{atual.camada}</span>
              <span className="text-[11px] font-bold text-slate-400">Passo {step + 1} de {TOTAL}</span>
            </div>
            <h3 className="text-lg font-black leading-tight text-slate-900">{atual.titulo}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">{atual.descricao}</p>

            <div className="mt-3 grid grid-cols-2 gap-2">
              <StatBox label="Unidade de dados" value={atual.unidade} />
              <StatBox
                label="Cabeçalhos dentro"
                value={atual.headers.length === 0 ? 'Nenhum' : atual.headers.map((id) => id.toUpperCase()).join(' + ')}
                tone="good"
              />
            </div>

            <div className="mt-3">
              <Hint>
                <span className="inline-flex items-start gap-1.5">
                  <Lightbulb size={14} className="mt-0.5 shrink-0" aria-hidden="true" /> {atual.dica}
                </span>
              </Hint>
            </div>

            {ultimo ? (
              <div className="mt-3">
                <Feedback status="correct" title="Viagem concluída!">
                  Você acompanhou o encapsulamento nas quatro camadas, o salto pelo roteador e o desencapsulamento no
                  servidor. Agora é hora do quiz.
                </Feedback>
              </div>
            ) : null}
          </Card>

          <Card>
            <SectionTitle icon={<Layers size={18} />} title="As quatro camadas" hint="Toque para ver o papel de cada uma" />
            <div className="space-y-2">
              {(Object.keys(LAYERS) as LayerId[]).map((id) => {
                const camada = LAYERS[id]
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPicked({ titulo: `${camada.nome} · ${camada.protocolo}`, texto: camada.resumo })}
                    className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2 text-left transition hover:border-brand-200 hover:bg-brand-50/60"
                  >
                    <span className="h-8 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: camada.cor }} />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-extrabold text-slate-900">
                        {camada.nome} · {camada.protocolo}
                      </span>
                      <span className="block text-[11px] font-semibold text-slate-500">Unidade: {camada.unidade}</span>
                    </span>
                    <ChevronRight size={15} className="shrink-0 text-slate-400" aria-hidden="true" />
                  </button>
                )
              })}
            </div>
          </Card>

          <Card>
            <SectionTitle icon={<Trophy size={18} />} title="Quiz da viagem" hint="Disponível ao chegar ao último passo" />
            {!ultimo ? (
              <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-4 text-center text-xs font-semibold text-slate-500">
                Avance até o passo {TOTAL} para liberar as três perguntas.
              </p>
            ) : (
              <div className="space-y-4">
                {QUIZ.map((pergunta, indice) => (
                  <fieldset key={pergunta.pergunta}>
                    <legend className="text-sm font-extrabold text-slate-800">
                      {indice + 1}. {pergunta.pergunta}
                    </legend>
                    <div className="mt-2 grid gap-1.5">
                      {pergunta.opcoes.map((opcao, opcaoIndice) => {
                        const marcada = answers[indice] === opcaoIndice
                        const certa = pergunta.correta === opcaoIndice
                        const estilo = checked
                          ? certa
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                            : marcada
                              ? 'border-rose-300 bg-rose-50 text-rose-800'
                              : 'border-slate-200 bg-white text-slate-500'
                          : marcada
                            ? 'border-brand-400 bg-brand-50 text-brand-800'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50/60'
                        return (
                          <button
                            key={opcao}
                            type="button"
                            onClick={() => escolher(indice, opcaoIndice)}
                            aria-pressed={marcada}
                            disabled={checked}
                            className={`rounded-lg border px-3 py-2 text-left text-xs font-bold transition disabled:cursor-default ${estilo}`}
                          >
                            {opcao}
                            {checked && certa ? ' ✓' : checked && marcada ? ' ✗' : ''}
                          </button>
                        )
                      })}
                    </div>
                    {checked ? <p className="mt-1.5 text-[11px] text-slate-500">{pergunta.explicacao}</p> : null}
                  </fieldset>
                ))}

                {!checked ? (
                  <PrimaryButton onClick={() => setChecked(true)} disabled={!completas} className="w-full">
                    Conferir respostas
                  </PrimaryButton>
                ) : (
                  <Feedback status={acertos === QUIZ.length ? 'correct' : acertos >= 2 ? 'info' : 'wrong'}>
                    Você acertou {acertos} de {QUIZ.length}. {acertos === QUIZ.length ? 'Missão cumprida!' : 'Reveja a animação e tente de novo.'}
                  </Feedback>
                )}
              </div>
            )}
          </Card>
        </div>
      </div>
    </Layout>
  )
}
