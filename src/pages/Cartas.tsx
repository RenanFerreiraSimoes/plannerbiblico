import { Lock } from 'lucide-react'
import { dataCurta } from '../lib/datas'
import { useCartas } from '../lib/useCartas'


export default function Cartas() {
  const { lista, erro } = useCartas()


  return (
    <div className="space-y-5">
      <h1 className="titulo">Cartas para você</h1>
      {erro && <p className="text-sm text-red-500">{erro}</p>}
      {!lista && !erro && <p className="text-tinta/50">Carregando…</p>}
      {lista?.length === 0 && <div className="card text-center text-tinta/70">Ainda não há cartas por aqui. 🤍</div>}


      {lista?.map(c => {
        if (c.aberta) {
          return (
            <article key={c.id} className="card">
              <p className="text-xs uppercase tracking-widest text-ouro">
                {c.porMarco ? `Aberta em ${dataCurta(c.abertaEm)}` : dataCurta(c.abertaEm)}{c.de ? ` · de ${c.de}` : ''}
              </p>
              {c.porMarco && c.conquista && <p className="mt-1 text-xs text-tinta/50">{c.conquista} ✨</p>}
              <h2 className="mt-1 font-display text-2xl text-blush-600">{c.titulo}</h2>
              <p className="mt-2 whitespace-pre-line leading-relaxed">{c.texto}</p>
            </article>
          )
        }


        if (!c.porMarco) {
          return (
            <div key={c.id} className="card flex items-center gap-3 text-tinta/50">
              <Lock size={18} /> Uma carta chega em {c.liberarEm ? dataCurta(c.liberarEm) : 'breve'}
            </div>
          )
        }


        const pct = c.situacao.total ? Math.min(100, Math.round((c.situacao.atual / c.situacao.total) * 100)) : 0
        return (
          <div key={c.id} className="card space-y-3 text-tinta/60">
            <div className="flex items-center gap-3"><Lock size={18} className="shrink-0" /> {c.condicao}</div>
            <div className="h-1.5 overflow-hidden rounded-full bg-nude/60">
              <div className="h-full rounded-full bg-ouro" style={{ width: `${pct}%` }} />
            </div>
            <p className="text-xs">{c.progresso}</p>
          </div>
        )
      })}
    </div>
  )
}