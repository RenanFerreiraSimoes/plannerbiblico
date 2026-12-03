import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { Bookmark, ChevronLeft, ChevronRight, Copy, Image as Imagem, Pencil, Search, Share2, Star, X } from 'lucide-react'
import { LIVROS } from '../lib/plano'
import { bibliaCompleta, textoCapitulo, traducaoEfetiva } from '../lib/biblia'
import { useAuth } from '../lib/AuthContext'
import { useColecao } from '../lib/useColecao'
import { useMarcador } from '../lib/useMarcador'
import CartaoVersiculo from '../components/CartaoVersiculo'


/* ---------- utilitários ---------- */


const sem = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
const bruto = (s: string) => s.toLowerCase().replace(/[\s.]/g, '')
const chave = (s: string) => sem(s).replace(/[\s.]/g, '')


function acharLivro(txt: string): number {
  const b = bruto(txt)
  const k = chave(txt)
  if (!k) return -1
  let i = LIVROS.findIndex(l => bruto(l.nome) === b || bruto(l.abrev) === b)
  if (i >= 0) return i
  i = LIVROS.findIndex(l => chave(l.nome) === k || chave(l.abrev) === k)
  if (i >= 0) return i
  if (k.length >= 3) i = LIVROS.findIndex(l => chave(l.nome).startsWith(k))
  return i
}


type Ref = { l: number; c: number; v?: number; f?: number } | { erro: string } | null


function lerReferencia(txt: string): Ref {
  const m = txt.match(/^\s*([1-3]?\s*[a-zà-ú][a-zà-ú\s.]*?)\s*(\d+)(?:\s*[:.,]\s*(\d+)(?:\s*-\s*(\d+))?)?\s*$/i)
  if (!m) return null
  const l = acharLivro(m[1])
  if (l < 0) return null
  const c = Number(m[2])
  if (c < 1 || c > LIVROS[l].caps) return { erro: `${LIVROS[l].nome} tem só ${LIVROS[l].caps} capítulos.` }
  return { l, c, v: m[3] ? Number(m[3]) : undefined, f: m[4] ? Number(m[4]) : undefined }
}


// agrupa versículos seguidos: [1,2,3,5] -> [[1,2,3],[5]]
function grupos(vs: number[]) {
  const o: number[][] = []
  for (const v of vs) {
    const ult = o[o.length - 1]
    if (ult && ult[ult.length - 1] === v - 1) ult.push(v)
    else o.push([v])
  }
  return o
}


const faixa = (g: number[]) => (g.length > 1 ? `${g[0]}-${g[g.length - 1]}` : `${g[0]}`)
const faixas = (vs: number[]) => grupos(vs).map(faixa).join(', ')


const CORES = [
  { id: 'amarelo', fundo: 'bg-amber-100', bolinha: 'bg-amber-300' },
  { id: 'rosa', fundo: 'bg-pink-100', bolinha: 'bg-pink-300' },
  { id: 'verde', fundo: 'bg-emerald-100', bolinha: 'bg-emerald-300' },
  { id: 'azul', fundo: 'bg-sky-100', bolinha: 'bg-sky-300' },
]


const TAMANHOS = [15, 17, 19, 22, 26]


function lerPos() {
  try {
    const p = JSON.parse(localStorage.getItem('biblia-pos') || '')
    if (Number.isInteger(p.l) && p.l >= 0 && p.l < LIVROS.length && p.c >= 1 && p.c <= LIVROS[p.l].caps) return { l: p.l as number, c: p.c as number }
  } catch { /* sem posição salva */ }
  return { l: 0, c: 1 }
}


function vizinho(l: number, c: number, d: number): [number, number] | null {
  if (d < 0) {
    if (c > 1) return [l, c - 1]
    if (l > 0) return [l - 1, LIVROS[l - 1].caps]
    return null
  }
  if (c < LIVROS[l].caps) return [l, c + 1]
  if (l < LIVROS.length - 1) return [l + 1, 1]
  return null
}


function Destacado({ t, n, termos }: { t: string; n: string; termos: string[] }) {
  if (t.length !== n.length) return <>{t}</>
  const marc = new Array<boolean>(t.length).fill(false)
  for (const termo of termos) {
    if (!termo) continue
    let i = n.indexOf(termo)
    while (i >= 0) {
      for (let k = i; k < i + termo.length; k++) marc[k] = true
      i = n.indexOf(termo, i + termo.length)
    }
  }
  const partes: { txt: string; on: boolean }[] = []
  for (let i = 0; i < t.length; i++) {
    const ult = partes[partes.length - 1]
    if (ult && ult.on === marc[i]) ult.txt += t[i]
    else partes.push({ txt: t[i], on: marc[i] })
  }
  return <>{partes.map((p, i) => p.on ? <mark key={i} className="rounded bg-amber-200 px-0.5 text-tinta">{p.txt}</mark> : <span key={i}>{p.txt}</span>)}</>
}


const campo = 'rounded-2xl border border-blush-100 bg-white px-4 py-2.5 text-sm outline-none focus:border-blush-500'


type Verso = { l: number; c: number; v: number; t: string; n: string }
type Marcacao = { livro: number; cap: number; v: number; cor: string }
type Fav = { tipo: string; ref: string }


/* ---------- tela ---------- */


export default function Biblia() {
  const { perfil } = useAuth()
  const navigate = useNavigate()
  const trad = traducaoEfetiva(perfil?.traducao)
  const [params, setParams] = useSearchParams()
  const [modo, setModo] = useState<'ler' | 'buscar'>('ler')
  const pos = useMemo(lerPos, [])


  /* leitura */
  const l0 = Number(params.get('l'))
  const livro = params.has('l') && Number.isInteger(l0) && l0 >= 0 && l0 < LIVROS.length ? l0 : pos.l
  const c0 = Number(params.get('c'))
  const cap = params.has('c') && c0 >= 1 && c0 <= LIVROS[livro].caps ? c0 : (livro === pos.l ? pos.c : 1)
  const vDest = Number(params.get('v')) || 0
  const vFim = Number(params.get('f')) || vDest


  const [versos, setVersos] = useState<string[] | null>(null)
  const [erro, setErro] = useState('')
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [aviso, setAviso] = useState('')
  const [pisca, setPisca] = useState(true)
  const [cartao, setCartao] = useState<{ texto: string; referencia: string } | null>(null)
  const [tam, setTam] = useState(() => {
    const n = Number(localStorage.getItem('biblia-fonte'))
    return n >= 0 && n < TAMANHOS.length && localStorage.getItem('biblia-fonte') !== null ? n : 1
  })


  const marc = useColecao<Marcacao>('marcacoes')
  const favs = useColecao<Fav>('favoritos')
  const { marcador, salvar: salvarMarcador, remover: removerMarcador } = useMarcador()


  const marcadorNoCapitulo = !!marcador && marcador.l === livro && marcador.c === cap


  const doCapitulo = useMemo(() => {
    const m: Record<number, { id: string; cor: string }> = {}
    marc.itens?.forEach(x => { if (x.livro === livro && x.cap === cap) m[x.v] = { id: x.id, cor: x.cor } })
    return m
  }, [marc.itens, livro, cap])


  // versículos deste capítulo que já estão nos favoritos
  const favVersos = useMemo(() => {
    const s = new Set<number>()
    favs.itens?.forEach(f => {
      if (f.tipo !== 'versiculo') return
      const m = f.ref?.match(/^(\S+)\s+(\d+)(?::(.+))?$/)
      if (!m || !m[3] || m[1] !== LIVROS[livro].abrev || Number(m[2]) !== cap) return
      m[3].split(',').forEach(p => {
        const [a, b] = p.split('-').map(x => Number(x.trim()))
        if (!a) return
        for (let v = a; v <= (b || a); v++) s.add(v)
      })
    })
    return s
  }, [favs.itens, livro, cap])


  useEffect(() => { localStorage.setItem('biblia-pos', JSON.stringify({ l: livro, c: cap })); setSel(new Set()) }, [livro, cap])
  useEffect(() => { localStorage.setItem('biblia-fonte', String(tam)) }, [tam])


  useEffect(() => {
    let vivo = true
    setVersos(null); setErro('')
    textoCapitulo(trad, livro, cap)
      .then(v => { if (vivo) setVersos(v) })
      .catch(e => { if (vivo) setErro(e instanceof Error ? e.message : 'Não foi possível carregar o capítulo.') })
    return () => { vivo = false }
  }, [trad, livro, cap])


  useEffect(() => {
    if (!versos || modo !== 'ler') return
    if (vDest) setTimeout(() => document.getElementById(`v${vDest}`)?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 80)
    else window.scrollTo({ top: 0 })
  }, [versos, modo]) // eslint-disable-line react-hooks/exhaustive-deps


  useEffect(() => {
    setPisca(true)
    const t = setTimeout(() => setPisca(false), 4000)
    return () => clearTimeout(t)
  }, [livro, cap, vDest, vFim])


  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(''), 2200)
    return () => clearTimeout(t)
  }, [aviso])


  function irPara(l: number, c: number, v?: number, f?: number) {
    const p: Record<string, string> = { l: String(l), c: String(c) }
    if (v) p.v = String(v)
    if (v && f && f > v) p.f = String(f)
    setParams(p)
    setModo('ler')
  }


  function alternar(v: number) {
    setSel(s => { const n = new Set(s); if (n.has(v)) n.delete(v); else n.add(v); return n })
  }


  function aplicarCor(cor: string) {
    sel.forEach(v => {
      const ex = doCapitulo[v]
      if (!cor) { if (ex) marc.excluir(ex.id) }
      else if (ex) marc.atualizar(ex.id, { cor })
      else marc.adicionar({ livro, cap, v, cor })
    })
    setSel(new Set())
  }


  function textoSelecionado() {
    const vs = [...sel].sort((a, b) => a - b)
    const corpo = vs.map(v => versos?.[v - 1] ?? '').join(' ')
    return `“${corpo}”\n— ${LIVROS[livro].nome} ${cap}:${faixas(vs)} (${trad.toUpperCase()})`
  }


  async function copiar() {
    try { await navigator.clipboard.writeText(textoSelecionado()); setAviso('Copiado!') }
    catch { setAviso('Não foi possível copiar.') }
  }


  async function compartilhar() {
    if (typeof navigator.share === 'function') {
      try { await navigator.share({ text: textoSelecionado() }) } catch { /* cancelado */ }
    } else copiar()
  }


  function favoritar() {
    const vs = [...sel].sort((a, b) => a - b)
    let novos = 0
    grupos(vs).forEach(g => {
      if (g.every(v => favVersos.has(v))) return // já está nos favoritos
      const r = faixa(g)
      const cor = doCapitulo[g[0]]?.cor
      favs.adicionar({
        tipo: 'versiculo',
        ref: `${LIVROS[livro].abrev} ${cap}:${r}`,
        rotulo: `${LIVROS[livro].nome} ${cap}:${r}`,
        trecho: g.map(v => versos?.[v - 1] ?? '').join(' '),
        traducao: trad,
        ...(cor ? { cor } : {}),
      })
      novos++
    })
    setAviso(novos ? 'Guardado nos favoritos ★' : 'Já está nos favoritos.')
    setSel(new Set())
  }


  function anotar() {
    const vs = [...sel].sort((a, b) => a - b)
    navigate('/diario', {
      state: {
        titulo: `${LIVROS[livro].nome} ${cap}:${faixas(vs)}`,
        texto: `${textoSelecionado()}\n\n`,
        categoria: 'Versículos que falaram comigo',
      },
    })
  }


  function criarCartao() {
    const vs = [...sel].sort((a, b) => a - b)
    setCartao({
      texto: vs.map(v => versos?.[v - 1] ?? '').join(' '),
      referencia: `${LIVROS[livro].nome} ${cap}:${faixas(vs)} · ${trad.toUpperCase()}`,
    })
    setSel(new Set())
  }


  /* marcador de leitura */
  const falhaMarcador = () => setAviso('Não foi possível salvar o marcador.')


  function marcarCapitulo() {
    if (marcadorNoCapitulo) {
      removerMarcador().catch(falhaMarcador)
      setAviso('Marcador retirado.')
    } else {
      salvarMarcador({ l: livro, c: cap }).catch(falhaMarcador)
      setAviso(`Marcador em ${LIVROS[livro].nome} ${cap} 🔖`)
    }
  }


  function pareiAqui() {
    const v = Math.min(...sel)
    salvarMarcador({ l: livro, c: cap, v }).catch(falhaMarcador)
    setAviso(`Marcador em ${LIVROS[livro].nome} ${cap}:${v} 🔖`)
    setSel(new Set())
  }


  /* pesquisa */
  const [q, setQ] = useState('')
  const dq = useDeferredValue(q)
  const [escopo, setEscopo] = useState<'todos' | 'at' | 'nt'>('todos')
  const [livroF, setLivroF] = useState(-1)
  const [exata, setExata] = useState(false)
  const [limite, setLimite] = useState(40)
  const [biblia, setBiblia] = useState<any[] | null>(null)
  const [erroBusca, setErroBusca] = useState('')


  useEffect(() => {
    if (modo !== 'buscar' || biblia) return
    bibliaCompleta(trad).then(setBiblia).catch(e => setErroBusca(e instanceof Error ? e.message : 'Não foi possível carregar a Bíblia.'))
  }, [modo, biblia, trad])


  const indice = useMemo<Verso[] | null>(() => {
    if (!biblia) return null
    const out: Verso[] = []
    biblia.forEach((b, l) => b.chapters.forEach((cp: string[], c: number) => cp.forEach((t, v) => out.push({ l, c: c + 1, v: v + 1, t, n: sem(t) }))))
    return out
  }, [biblia])


  const termos = useMemo(() => {
    const base = sem(dq).trim().replace(/\s+/g, ' ')
    if (base.length < 3) return []
    return exata ? [base] : base.split(' ').filter(t => t.length >= 2)
  }, [dq, exata])


  const resultados = useMemo(() => {
    if (!indice || termos.length === 0) return []
    return indice.filter(x => {
      if (livroF >= 0 ? x.l !== livroF : escopo === 'at' ? x.l >= 39 : escopo === 'nt' ? x.l < 39 : false) return false
      return termos.every(t => x.n.includes(t))
    })
  }, [indice, termos, escopo, livroF])


  useEffect(() => { setLimite(40) }, [dq, escopo, livroF, exata])


  const ref = useMemo(() => lerReferencia(q), [q])
  const refOk = ref && 'l' in ref ? ref : null
  const refErro = ref && 'erro' in ref ? ref.erro : ''


  function abrirRef() {
    if (refOk) irPara(refOk.l, refOk.c, refOk.v, refOk.f)
  }


  const anterior = vizinho(livro, cap, -1)
  const proximo = vizinho(livro, cap, 1)
  const livroAT = LIVROS.slice(0, 39)
  const livroNT = LIVROS.slice(39)


  return (
    <div className="space-y-5">
      <div className="flex items-end justify-between gap-3">
        <h1 className="titulo">Bíblia</h1>
        <span className="pb-1 text-xs text-tinta/50">{trad.toUpperCase()}</span>
      </div>


      <div className="flex gap-2">
        {(['ler', 'buscar'] as const).map(m => (
          <button key={m} onClick={() => setModo(m)}
            className={`flex-1 rounded-2xl px-4 py-2.5 text-sm transition ${modo === m ? 'bg-blush-100 font-medium text-blush-600' : 'bg-white/70 text-tinta/60 hover:bg-blush-50'}`}>
            {m === 'ler' ? 'Ler' : 'Pesquisar'}
          </button>
        ))}
      </div>


      {modo === 'ler' && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <select aria-label="Livro" value={livro} onChange={e => irPara(Number(e.target.value), 1)} className={`${campo} min-w-0 flex-1`}>
              <optgroup label="Antigo Testamento">
                {livroAT.map((l, i) => <option key={i} value={i}>{l.nome}</option>)}
              </optgroup>
              <optgroup label="Novo Testamento">
                {livroNT.map((l, i) => <option key={i + 39} value={i + 39}>{l.nome}</option>)}
              </optgroup>
            </select>
            <select aria-label="Capítulo" value={cap} onChange={e => irPara(livro, Number(e.target.value))} className={campo}>
              {Array.from({ length: LIVROS[livro].caps }, (_, i) => <option key={i} value={i + 1}>Cap. {i + 1}</option>)}
            </select>
          </div>


          {marcador && !marcadorNoCapitulo && (
            <button type="button" onClick={() => irPara(marcador.l, marcador.c, marcador.v)}
              className="flex w-full items-center gap-2 rounded-2xl bg-blush-50 px-4 py-2.5 text-left text-sm text-blush-600 transition hover:bg-blush-100">
              <Bookmark size={16} className="shrink-0 fill-blush-500 text-blush-500" />
              <span className="min-w-0 flex-1">
                Seu marcador está em <strong>{LIVROS[marcador.l].nome} {marcador.c}{marcador.v ? `:${marcador.v}` : ''}</strong>
              </span>
              <span className="shrink-0 font-medium">Ir →</span>
            </button>
          )}


          <div className="flex items-center justify-between gap-2">
            <button disabled={!anterior} onClick={() => anterior && irPara(anterior[0], anterior[1])}
              className="flex items-center gap-1 rounded-2xl bg-white/70 px-3 py-2 text-sm text-tinta/70 transition hover:bg-blush-50 disabled:opacity-30">
              <ChevronLeft size={16} /> Anterior
            </button>
            <div className="flex items-center gap-1 text-sm text-tinta/70">
              <button aria-label="Diminuir letra" disabled={tam === 0} onClick={() => setTam(t => t - 1)} className="rounded-xl bg-white/70 px-3 py-2 text-xs transition hover:bg-blush-50 disabled:opacity-30">A−</button>
              <button aria-label="Aumentar letra" disabled={tam === TAMANHOS.length - 1} onClick={() => setTam(t => t + 1)} className="rounded-xl bg-white/70 px-3 py-2 text-base transition hover:bg-blush-50 disabled:opacity-30">A+</button>
            </div>
            <button disabled={!proximo} onClick={() => proximo && irPara(proximo[0], proximo[1])}
              className="flex items-center gap-1 rounded-2xl bg-white/70 px-3 py-2 text-sm text-tinta/70 transition hover:bg-blush-50 disabled:opacity-30">
              Próximo <ChevronRight size={16} />
            </button>
          </div>


          <div className="card">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-display text-3xl text-blush-600">{LIVROS[livro].nome} {cap}</h2>
              <button type="button" onClick={marcarCapitulo}
                aria-label={marcadorNoCapitulo ? 'Tirar marcador' : 'Colocar marcador neste capítulo'}
                title={marcadorNoCapitulo ? 'Tirar marcador' : 'Colocar marcador neste capítulo'}
                className="rounded-full p-1.5 transition hover:bg-blush-50">
                <Bookmark size={24} className={marcadorNoCapitulo ? 'fill-blush-500 text-blush-500' : 'text-tinta/40'} />
              </button>
            </div>
            {erro && <p className="mt-4 text-sm text-red-600">{erro}</p>}
            {!erro && !versos && <p className="mt-4 text-sm text-tinta/60">Carregando…</p>}
            {versos && (
              <div className="mt-4 space-y-1" style={{ fontSize: TAMANHOS[tam] }}>
                {versos.map((t, i) => {
                  const n = i + 1
                  const cor = CORES.find(c => c.id === doCapitulo[n]?.cor)
                  const alvo = pisca && vDest > 0 && n >= vDest && n <= vFim
                  const temMarcador = marcadorNoCapitulo && marcador?.v === n
                  return (
                    <p key={n} id={`v${n}`} onClick={() => alternar(n)}
                      className={`cursor-pointer rounded-xl px-2 py-1 leading-relaxed transition ${cor?.fundo ?? ''} ${sel.has(n) ? 'ring-2 ring-ouro' : ''} ${alvo ? 'ring-2 ring-blush-500' : ''}`}>
                      <sup className="mr-1 text-[0.6em] font-semibold text-ouro">{n}</sup>{t}
                      {favVersos.has(n) && <Star size={12} className="ml-1 inline fill-ouro text-ouro" aria-label="Favorito" />}
                      {temMarcador && <Bookmark size={14} className="ml-1 inline fill-blush-500 text-blush-500" aria-label="Marcador" />}
                    </p>
                  )
                })}
              </div>
            )}
          </div>
          {versos && <p className="text-center text-xs text-tinta/50">Toque nos versículos para marcar, favoritar, anotar ou compartilhar. Use a fitinha 🔖 para guardar onde parou.</p>}
          {sel.size > 0 && <div className="h-44" />}
        </>
      )}


      {modo === 'buscar' && (
        <>
          <div className="relative">
            <Search size={16} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-tinta/40" />
            <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') abrirRef() }}
              placeholder="Palavra, frase ou referência (Jo 3:16)" className={`${campo} w-full pl-10`} />
          </div>


          {refOk && (
            <button onClick={abrirRef} className="card w-full text-left text-sm text-blush-600 transition hover:bg-blush-50">
              Abrir <strong>{LIVROS[refOk.l].nome} {refOk.c}{refOk.v ? `:${refOk.v}${refOk.f && refOk.f > refOk.v ? `-${refOk.f}` : ''}` : ''}</strong> →
            </button>
          )}
          {refErro && <p className="text-sm text-red-600">{refErro}</p>}


          <div className="flex flex-wrap items-center gap-2">
            {([['todos', 'Toda a Bíblia'], ['at', 'Antigo Test.'], ['nt', 'Novo Test.']] as const).map(([id, nome]) => (
              <button key={id} disabled={livroF >= 0} onClick={() => setEscopo(id)}
                className={`rounded-2xl px-3 py-2 text-xs transition disabled:opacity-40 ${escopo === id && livroF < 0 ? 'bg-blush-100 font-medium text-blush-600' : 'bg-white/70 text-tinta/60 hover:bg-blush-50'}`}>
                {nome}
              </button>
            ))}
            <select aria-label="Filtrar por livro" value={livroF} onChange={e => setLivroF(Number(e.target.value))} className={`${campo} !py-2 text-xs`}>
              <option value={-1}>Todos os livros</option>
              {LIVROS.map((l, i) => <option key={i} value={i}>{l.nome}</option>)}
            </select>
          </div>
          <label className="flex items-center gap-2 text-sm text-tinta/70">
            <input type="checkbox" checked={exata} onChange={e => setExata(e.target.checked)} /> Frase exata
          </label>


          {erroBusca && <p className="text-sm text-red-600">{erroBusca}</p>}
          {!erroBusca && !indice && <p className="text-sm text-tinta/60">Preparando a pesquisa…</p>}
          {indice && termos.length === 0 && <p className="text-sm text-tinta/60">Digite pelo menos 3 letras.</p>}


          {indice && termos.length > 0 && (
            <>
              <p className="text-sm text-tinta/60">
                {resultados.length === 0 ? 'Nenhum versículo encontrado.' : `${resultados.length} ${resultados.length === 1 ? 'resultado' : 'resultados'}`}
              </p>
              <div className="space-y-3">
                {resultados.slice(0, limite).map(r => (
                  <button key={`${r.l}-${r.c}-${r.v}`} onClick={() => irPara(r.l, r.c, r.v)}
                    className="card block w-full text-left transition hover:bg-blush-50">
                    <p className="font-display text-xl text-blush-600">{LIVROS[r.l].nome} {r.c}:{r.v}</p>
                    <p className="mt-1 text-sm leading-relaxed text-tinta/80"><Destacado t={r.t} n={r.n} termos={termos} /></p>
                  </button>
                ))}
              </div>
              {resultados.length > limite && (
                <button onClick={() => setLimite(x => x + 40)} className="w-full rounded-2xl bg-white/70 py-3 text-sm text-blush-600 transition hover:bg-blush-50">
                  Mostrar mais
                </button>
              )}
            </>
          )}
        </>
      )}


      {/* Barra e aviso são desenhados direto no <body> (portal): assim ficam presos à tela,
          e não ao conteúdo, que tem animação de entrada. */}
      {modo === 'ler' && sel.size > 0 && createPortal(
        <div className="fixed inset-x-3 bottom-[4.75rem] z-20 rounded-3xl border border-blush-100 bg-white p-3 shadow-lg md:bottom-4 md:left-[17rem] md:right-6 md:mx-auto md:max-w-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="pl-1 text-xs text-tinta/60">{sel.size} {sel.size === 1 ? 'versículo' : 'versículos'}</span>
            <button aria-label="Limpar seleção" onClick={() => setSel(new Set())} className="rounded-full p-1 text-tinta/50 hover:bg-blush-50"><X size={16} /></button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            {CORES.map(c => (
              <button key={c.id} aria-label={`Marcar de ${c.id}`} onClick={() => aplicarCor(c.id)} className={`h-8 w-8 rounded-full ${c.bolinha}`} />
            ))}
            <button onClick={() => aplicarCor('')} className="rounded-xl px-2 py-1.5 text-xs text-tinta/60 hover:bg-blush-50">Sem cor</button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button onClick={favoritar} className="flex items-center gap-1 rounded-xl bg-blush-100 px-3 py-2 text-xs text-blush-600"><Star size={14} /> Favoritar</button>
            <button onClick={anotar} className="flex items-center gap-1 rounded-xl bg-blush-100 px-3 py-2 text-xs text-blush-600"><Pencil size={14} /> Anotar</button>
            <button onClick={pareiAqui} className="flex items-center gap-1 rounded-xl bg-blush-100 px-3 py-2 text-xs text-blush-600"><Bookmark size={14} /> Parei aqui</button>
            <button onClick={criarCartao} className="flex items-center gap-1 rounded-xl bg-blush-100 px-3 py-2 text-xs text-blush-600"><Imagem size={14} /> Imagem</button>
            <button onClick={copiar} className="flex items-center gap-1 rounded-xl bg-blush-100 px-3 py-2 text-xs text-blush-600"><Copy size={14} /> Copiar</button>
            <button onClick={compartilhar} className="flex items-center gap-1 rounded-xl bg-blush-100 px-3 py-2 text-xs text-blush-600"><Share2 size={14} /> Enviar</button>
          </div>
        </div>,
        document.body,
      )}


      {aviso && createPortal(
        <div className="fixed inset-x-0 top-6 z-30 mx-auto w-fit rounded-full bg-tinta px-5 py-2 text-sm text-white shadow-lg">{aviso}</div>,
        document.body,
      )}


      {cartao && <CartaoVersiculo texto={cartao.texto} referencia={cartao.referencia} onFechar={() => setCartao(null)} />}
    </div>
  )
}