import { Link } from 'react-router-dom'
import { Mail } from 'lucide-react'
import { hojeISO } from '../lib/datas'
import { useCartas } from '../lib/useCartas'


export default function CartaDeHoje() {
  const { lista } = useCartas()
  const hoje = hojeISO()
  const novas = (lista ?? []).filter(c => c.aberta && c.abertaEm === hoje)


  if (novas.length === 0) return null
  const c = novas[0]


  return (
    <Link to="/cartas" className="card flex items-center gap-4 bg-gradient-to-br from-blush-100 to-nude/60 transition hover:opacity-90">
      <Mail size={24} strokeWidth={1.5} className="shrink-0 text-ouro" />
      <div>
        <p className="text-xs uppercase tracking-widest text-ouro">
          {c.porMarco ? 'Uma carta se abriu para você' : 'Uma carta chegou para você hoje'}
        </p>
        <p className="font-display text-2xl text-blush-600">{c.titulo}</p>
        {novas.length > 1 && <p className="text-xs text-tinta/60">e mais {novas.length - 1}</p>}
      </div>
    </Link>
  )
}