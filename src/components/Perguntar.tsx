import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { Sparkles, X, Send, Trash2 } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { LIVROS, PLANO, rotulo } from '../lib/plano'
import { numeroDiaHoje } from '../pages/Hoje'

type Msg = { papel: 'user' | 'model'; texto: string }
type Contexto = { rotulo: string; livroIdx: number; capIni: number; capFim: number }

function contextoDa(pathname: string, search: string, inicio?: string): Contexto | null {
  let d = null as (typeof PLANO)[number] | null
  const m = pathname.match(/^\/dia\/(\d+)/)
  if (m) d = PLANO[Number(m[1]) - 1] ?? null
  else if (pathname === '/hoje' && inicio) d = PLANO[numeroDiaHoje(inicio) - 1] ?? null
  if (d) return { rotulo: rotulo(d), livroIdx: d.livroIdx, capIni: d.capIni, capFim: d.capFim }

  if (pathname.startsWith('/biblia')) {
    const p = new URLSearchParams(search)
    let l = Number(p.get('l')), c = Number(p.get('c'))
    // sem ?l=&c= no endereço, usa o capítulo que a Bíblia guardou como aberto
    if (!p.has('l') || !p.has('c')) {
      try {
        const s = JSON.parse(localStorage.getItem('biblia-pos') || '')
        l = Number(s.l); c = Number(s.c)
      } catch { return null }
    }
    if (Number.isInteger(l) && LIVROS[l] && Number.isInteger(c) && c >= 1 && c <= LIVROS[l].caps) {
      return { rotulo: `${LIVROS[l].nome} ${c}`, livroIdx: l, capIni: c, capFim: c }
    }
  }
  return null
}

// A Bíblia é baixada só quando a primeira pergunta é feita
let cacheBiblia: Promise<{ chapters: string[][] }[]> | null = null
function carregarBiblia() {
  if (!cacheBiblia) {
    cacheBiblia = fetch('/biblia/acf.json')
      .then(r => { if (!r.ok) throw new Error('biblia'); return r.json() })
      .catch(e => { cacheBiblia = null; throw e })
  }
  return cacheBiblia
}

async function textoDo(ctx: Contexto): Promise<string> {
  try {
    const b = await carregarBiblia()
    const livro = b[ctx.livroIdx]
    let out = ''
    for (let c = ctx.capIni; c <= ctx.capFim; c++) {
      const vs = livro?.chapters?.[c - 1]
      if (!vs) continue
      out += `${LIVROS[ctx.livroIdx].nome} ${c}\n${vs.map((t, i) => `${i + 1} ${t}`).join(' ')}\n\n`
    }
    return out.slice(0, 12000)
  } catch {
    return ''
  }
}

export default function Perguntar() {
  const { pathname, search } = useLocation()
  const { user, perfil } = useAuth()
  const [aberto, setAberto] = useState(false)
  const [msgs, setMsgs] = useState<Msg[]>([])
  const [pergunta, setPergunta] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [erro, setErro] = useState('')
  const [detalhe, setDetalhe] = useState('')
  const fim = useRef<HTMLDivElement>(null)

  // "aberto" na lista: ao abrir, relê o capítulo atual da Bíblia
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const ctx = useMemo(() => contextoDa(pathname, search, perfil?.inicio), [pathname, search, perfil?.inicio, aberto])
  const chave = ctx?.rotulo ?? ''

  // trocou de passagem: começa uma conversa nova
  useEffect(() => { setMsgs([]); setErro(''); setDetalhe('') }, [chave])

  useEffect(() => { fim.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [msgs, enviando, aberto])

  useEffect(() => {
    if (!aberto) return
    const antes = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = antes }
  }, [aberto])

  if (!user || !/^\/(dia|hoje|biblia)/.test(pathname)) return null

  async function enviar(texto: string) {
    const p = texto.trim()
    if (p.length < 2 || enviando) return
    setErro(''); setDetalhe('')
    setEnviando(true)
    const historico = msgs.slice(-6)
    setMsgs(m => [...m, { papel: 'user', texto: p }])
    setPergunta('')
    try {
      const token = await user!.getIdToken()
      const trecho = ctx ? await textoDo(ctx) : ''
      const res = await fetch('/.netlify/functions/perguntar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ pergunta: p, referencia: ctx?.rotulo ?? '', trecho, historico }),
      })
      let dados: any = null
      try { dados = await res.json() } catch { /* não era JSON */ }
      if (!dados) throw new Error(res.status >= 500 ? `servidor-${res.status}` : 'sem-funcao')
      if (!res.ok || !dados.resposta) {
        setMsgs(m => m.slice(0, -1))
        setPergunta(p)
        setErro(dados.erro ?? 'Não foi possível responder agora.')
        if (typeof dados.detalhe === 'string') setDetalhe(dados.detalhe)
      } else {
        setMsgs(m => [...m, { papel: 'model', texto: dados.resposta }])
      }
    } catch (e: any) {
      setMsgs(m => m.slice(0, -1))
      setPergunta(p)
      const msg = String(e?.message ?? '')
      if (msg === 'sem-funcao') setErro('O assistente só funciona no site publicado, não no teste local.')
      else if (msg.startsWith('servidor-')) {
        setErro('O servidor demorou demais para responder. Tente de novo.')
        setDetalhe(`A Netlify devolveu o código ${msg.slice(9)} sem mensagem (provavelmente passou de 10 s).`)
      } else setErro('Sem conexão. Verifique a internet e tente de novo.')
    } finally {
      setEnviando(false)
    }
  }

  const sugestoes = ctx
    ? ['Explique este trecho com palavras simples', 'Qual era o contexto da época?', 'Como posso aplicar isso na minha vida?']
    : ['Como estudar a Bíblia com constância?', 'Qual a diferença entre Antigo e Novo Testamento?']

  return (
    <>
      <button onClick={() => setAberto(true)}
        className="fixed bottom-[5.5rem] right-4 z-20 flex items-center gap-2 rounded-full bg-blush-600 px-4 py-3 text-sm font-medium text-white shadow-lg transition hover:opacity-90 md:bottom-8 md:right-8">
        <Sparkles size={18} strokeWidth={1.7} /> Perguntar
      </button>

      {aberto && createPortal(
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/35 md:items-center" onClick={() => setAberto(false)}>
          <div onClick={e => e.stopPropagation()}
            className="flex h-[88vh] w-full max-w-lg flex-col overflow-hidden rounded-t-3xl bg-marfim text-tinta shadow-2xl md:h-[40rem] md:rounded-3xl">
            <div className="flex items-start justify-between gap-3 border-b border-blush-100 px-5 py-4">
              <div>
                <h2 className="font-display text-2xl text-blush-600">Tirar uma dúvida</h2>
                <p className="text-xs text-tinta/60">{ctx ? `Lendo: ${ctx.rotulo}` : 'Pergunta geral sobre a Bíblia'}</p>
              </div>
              <div className="flex items-center gap-1">
                {msgs.length > 0 && (
                  <button onClick={() => { setMsgs([]); setErro(''); setDetalhe('') }} aria-label="Limpar conversa"
                    className="rounded-full p-2 text-tinta/50 hover:bg-blush-50"><Trash2 size={18} /></button>
                )}
                <button onClick={() => setAberto(false)} aria-label="Fechar"
                  className="rounded-full p-2 text-tinta/50 hover:bg-blush-50"><X size={20} /></button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto px-5 py-4">
              <p className="rounded-2xl bg-blush-50 px-4 py-3 text-xs leading-relaxed text-tinta/70">
                Ferramenta de apoio ao estudo: pode errar e não substitui a Bíblia nem o ensino da sua igreja.
                Em temas de doutrina, converse com seu pastor. Não escreva dados pessoais nas perguntas.
              </p>

              {msgs.length === 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {sugestoes.map(s => (
                    <button key={s} onClick={() => enviar(s)} disabled={enviando}
                      className="rounded-full border border-blush-100 bg-white/60 px-3 py-1.5 text-left text-xs text-blush-600 hover:bg-blush-50">
                      {s}
                    </button>
                  ))}
                </div>
              )}

              {msgs.map((m, i) => (
                <div key={i} className={m.papel === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                  <p className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                    m.papel === 'user' ? 'bg-blush-100 text-tinta' : 'border border-blush-100 bg-white/70 text-tinta'}`}>
                    {m.texto}
                  </p>
                </div>
              ))}

              {enviando && <p className="text-sm italic text-tinta/50">Pensando com carinho…</p>}
              {erro && <p className="text-sm text-red-500">{erro}</p>}
              {detalhe && <p className="break-words text-[11px] leading-snug text-tinta/50">Detalhe técnico: {detalhe}</p>}
              <div ref={fim} />
            </div>

            <form className="border-t border-blush-100 px-4 py-3"
              onSubmit={e => { e.preventDefault(); enviar(pergunta) }}>
              <div className="flex items-end gap-2">
                <textarea className="campo min-h-[2.75rem] flex-1 resize-none" rows={2} maxLength={600}
                  placeholder="Escreva sua dúvida…" value={pergunta} onChange={e => setPergunta(e.target.value)} />
                <button className="btn !px-4" disabled={enviando || pergunta.trim().length < 2} aria-label="Enviar">
                  <Send size={18} />
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body,
      )}
    </>
  )
}