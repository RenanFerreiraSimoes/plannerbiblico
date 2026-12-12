import { useEffect, useRef, useState } from 'react'
import { deleteDoc, doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { Plus, X } from 'lucide-react'
import { db } from '../lib/firebase'
import { useAuth } from '../lib/AuthContext'
import { LIVROS } from '../lib/plano'
import { mapaPronto, type ModeloMapa } from '../data/mapas'

interface Filho { id: string; texto: string }
interface Galho { id: string; texto: string; cor: string; filhos: Filho[] }
interface Mapa { centro: string; galhos: Galho[] }
type Origem = 'modelo' | 'proprio' | 'vazio'

const CORES = ['#c9708a', '#c9a24a', '#6f9d6a', '#5f87bf', '#9577b8', '#d17f4f']
const GUIA = ['Quem aparece?', 'O que acontece?', 'Onde e quando?', 'O que aprendo sobre Deus?', 'O que vou colocar em prática?']
const MAX_GALHOS = 10
const MAX_FILHOS = 8

const novoId = () => Math.random().toString(36).slice(2, 9)
const criarGalho = (texto: string, i: number): Galho => ({ id: novoId(), texto, cor: CORES[i % CORES.length], filhos: [] })

function doModelo(m: ModeloMapa): Mapa {
  return {
    centro: m.c,
    galhos: m.g.map(([texto, filhos], i) => ({
      id: `m${i}`,
      texto,
      cor: CORES[i % CORES.length],
      filhos: filhos.map((t, j) => ({ id: `m${i}-${j}`, texto: t })),
    })),
  }
}

export default function MapaMental({ livroIdx, cap, titulo }: { livroIdx: number; cap: number; titulo: string }) {
  const { user } = useAuth()
  const chave = `${livroIdx}-${cap}`
  const modelo = mapaPronto(LIVROS[livroIdx].abrev, cap)
  const [mapa, setMapa] = useState<Mapa | null>(null)
  const [origem, setOrigem] = useState<Origem>('vazio')
  const [estado, setEstado] = useState<'carregando' | 'ok' | 'salvando' | 'erro'>('carregando')
  const [editando, setEditando] = useState(false)
  const timer = useRef<number>(undefined)

  const refDoc = () => doc(db, 'users', user!.uid, 'mapas', chave)

  useEffect(() => {
    let vivo = true
    setMapa(null); setEditando(false); setEstado('carregando')
    getDoc(refDoc())
      .then(s => {
        if (!vivo) return
        const d = s.data()
        const galhos = (d?.galhos ?? []) as Galho[]
        if (galhos.length > 0) {
          setMapa({ centro: d?.centro ?? '', galhos }); setOrigem('proprio')
        } else if (modelo) {
          setMapa(doModelo(modelo)); setOrigem('modelo')
        } else {
          setMapa({ centro: d?.centro ?? '', galhos: [] }); setOrigem('vazio')
        }
        setEstado('ok')
      })
      .catch(() => {
        if (!vivo) return
        if (modelo) { setMapa(doModelo(modelo)); setOrigem('modelo'); setEstado('ok') }
        else setEstado('erro')
      })
    return () => { vivo = false }
  }, [chave]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!mapa) {
    return <p className="text-sm text-tinta/60">{estado === 'erro' ? 'Não foi possível carregar o mapa.' : 'Carregando…'}</p>
  }

  function mudar(novo: Mapa) {
    setMapa(novo)
    setOrigem('proprio')
    setEstado('salvando')
    clearTimeout(timer.current)
    timer.current = window.setTimeout(() => {
      setDoc(refDoc(), { centro: novo.centro, galhos: novo.galhos, livroIdx, cap, atualizadoEm: serverTimestamp() })
        .then(() => setEstado('ok'))
        .catch(() => setEstado('erro'))
    }, 800)
  }

  function personalizar() {
    setOrigem('proprio')
    setEditando(true)
  }

  function voltarAoOriginal() {
    if (!modelo) return
    if (!window.confirm('Voltar ao mapa original? As suas mudanças neste capítulo serão apagadas.')) return
    clearTimeout(timer.current)
    setEstado('salvando')
    deleteDoc(refDoc()).then(() => setEstado('ok')).catch(() => setEstado('erro'))
    setMapa(doModelo(modelo))
    setOrigem('modelo')
    setEditando(false)
  }

  const m = mapa
  const galhos = m.galhos
  const vazio = galhos.length === 0

  const mudarGalho = (id: string, p: Partial<Galho>) =>
    mudar({ ...m, galhos: galhos.map(g => (g.id === id ? { ...g, ...p } : g)) })
  const removerGalho = (id: string) => mudar({ ...m, galhos: galhos.filter(g => g.id !== id) })
  const novoGalho = () => mudar({ ...m, galhos: [...galhos, criarGalho('', galhos.length)] })
  const comecarGuia = () => {
    mudar({ ...m, galhos: GUIA.map((t, i) => criarGalho(t, i)) })
    setEditando(true)
  }
  const novoFilho = (gid: string) =>
    mudar({
      ...m,
      galhos: galhos.map(g =>
        g.id === gid && g.filhos.length < MAX_FILHOS ? { ...g, filhos: [...g.filhos, { id: novoId(), texto: '' }] } : g,
      ),
    })
  const mudarFilho = (gid: string, fid: string, texto: string) =>
    mudar({
      ...m,
      galhos: galhos.map(g => (g.id === gid ? { ...g, filhos: g.filhos.map(f => (f.id === fid ? { ...f, texto } : f)) } : g)),
    })
  const removerFilho = (gid: string, fid: string) =>
    mudar({ ...m, galhos: galhos.map(g => (g.id === gid ? { ...g, filhos: g.filhos.filter(f => f.id !== fid) } : g)) })

  const status =
    estado === 'salvando' ? 'Salvando…' : estado === 'erro' ? 'Erro ao salvar' : estado === 'ok' ? 'Salvo ✓' : ''

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-tinta/50">
          {origem === 'modelo' ? 'Mapa pronto para estudar este capítulo' : status}
        </span>
        <div className="flex gap-2">
          {origem === 'proprio' && modelo && !editando && (
            <button type="button" className="btn-suave !py-1.5 text-xs" onClick={voltarAoOriginal}>Mapa original</button>
          )}
          {origem === 'modelo' ? (
            <button type="button" className="btn-suave !py-1.5 text-xs" onClick={personalizar}>Personalizar</button>
          ) : !vazio || editando ? (
            <button type="button" className="btn-suave !py-1.5 text-xs" onClick={() => setEditando(e => !e)}>
              {editando ? 'Concluir' : 'Editar'}
            </button>
          ) : null}
        </div>
      </div>

      {vazio && !editando ? (
        <div className="space-y-3 py-4 text-center">
          <p className="text-sm text-tinta/70">
            O mapa pronto deste capítulo ainda está sendo preparado. Enquanto isso, você pode montar o seu:
            ele ajuda a organizar o que você leu e a lembrar depois.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" className="btn" onClick={comecarGuia}>Começar com perguntas-guia</button>
            <button type="button" className="btn-suave" onClick={() => setEditando(true)}>Começar em branco</button>
          </div>
        </div>
      ) : (
        <div className="overflow-x-auto pb-2">
          <div className="flex min-w-max items-center py-1">
            {/* centro */}
            <div className="w-36 shrink-0 rounded-2xl bg-blush-600 p-3 text-center text-white shadow">
              <p className="font-display text-lg leading-tight">{titulo}</p>
              {editando ? (
                <textarea
                  rows={3}
                  maxLength={100}
                  value={m.centro}
                  onChange={e => mudar({ ...m, centro: e.target.value })}
                  placeholder="Ideia central"
                  className="mt-2 w-full resize-none rounded-lg bg-white/20 p-1.5 text-xs text-white placeholder-white/70 outline-none"
                />
              ) : m.centro ? (
                <p className="mt-1 break-words text-xs text-white/90">{m.centro}</p>
              ) : null}
            </div>

            {!vazio && (
              <>
                <div className="h-0.5 w-5 shrink-0 bg-blush-300" />
                <div className="flex flex-col gap-4 border-l-2 border-blush-300 py-1">
                  {galhos.map(g => (
                    <div key={g.id} className="flex items-center">
                      <div className="h-0.5 w-5 shrink-0" style={{ background: g.cor }} />
                      <div className="w-40 shrink-0 space-y-1.5">
                        {editando ? (
                          <textarea
                            rows={2}
                            maxLength={80}
                            value={g.texto}
                            placeholder="Ideia principal"
                            onChange={e => mudarGalho(g.id, { texto: e.target.value })}
                            className="w-full resize-none rounded-xl px-3 py-2 text-sm text-white placeholder-white/70 outline-none"
                            style={{ background: g.cor }}
                          />
                        ) : (
                          <div className="break-words rounded-xl px-3 py-2 text-sm font-medium text-white" style={{ background: g.cor }}>
                            {g.texto || '…'}
                          </div>
                        )}
                        {editando && (
                          <>
                            <div className="flex flex-wrap items-center gap-1.5">
                              {CORES.map(c => (
                                <button
                                  key={c}
                                  type="button"
                                  aria-label="Mudar cor"
                                  onClick={() => mudarGalho(g.id, { cor: c })}
                                  className="h-4 w-4 rounded-full border-2"
                                  style={{ background: c, borderColor: c === g.cor ? '#4a3b3b' : 'transparent' }}
                                />
                              ))}
                            </div>
                            <div className="flex gap-3 text-xs">
                              {g.filhos.length < MAX_FILHOS && (
                                <button type="button" className="text-blush-600" onClick={() => novoFilho(g.id)}>+ ideia</button>
                              )}
                              <button type="button" className="text-red-400" onClick={() => removerGalho(g.id)}>remover</button>
                            </div>
                          </>
                        )}
                      </div>

                      {g.filhos.length > 0 && (
                        <>
                          <div className="h-0.5 w-4 shrink-0" style={{ background: g.cor }} />
                          <div className="flex flex-col gap-1.5 py-0.5" style={{ borderLeft: `2px solid ${g.cor}` }}>
                            {g.filhos.map(f => (
                              <div key={f.id} className="flex items-center">
                                <div className="h-0.5 w-3 shrink-0" style={{ background: g.cor }} />
                                {editando ? (
                                  <div className="flex items-center gap-1">
                                    <input
                                      value={f.texto}
                                      maxLength={100}
                                      placeholder="Ideia"
                                      onChange={e => mudarFilho(g.id, f.id, e.target.value)}
                                      className="w-48 rounded-lg border bg-white px-2 py-1 text-xs outline-none"
                                      style={{ borderColor: g.cor }}
                                    />
                                    <button type="button" aria-label="Remover ideia" className="text-tinta/40" onClick={() => removerFilho(g.id, f.id)}>
                                      <X size={14} />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="w-56 break-words rounded-lg border bg-white px-2 py-1 text-xs" style={{ borderColor: g.cor }}>
                                    {f.texto || '…'}
                                  </div>
                                )}
                              </div>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {editando && galhos.length < MAX_GALHOS && (
        <button type="button" className="btn-suave !py-1.5 text-xs" onClick={novoGalho}>
          <Plus size={14} /> Nova ideia principal
        </button>
      )}
      {!vazio && <p className="text-xs text-tinta/50">Deslize para o lado para ver o mapa inteiro.</p>}
    </div>
  )
}