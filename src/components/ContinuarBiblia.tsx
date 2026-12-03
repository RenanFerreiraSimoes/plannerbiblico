import { Link } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { useMarcador } from '../lib/useMarcador'
import { LIVROS } from '../lib/plano'

export default function ContinuarBiblia() {
  const { marcador } = useMarcador()
  if (!marcador) return null

  const { l, c, v } = marcador
  const ref = `${LIVROS[l].nome} ${c}${v ? `:${v}` : ''}`
  const destino = `/biblia?l=${l}&c=${c}${v ? `&v=${v}` : ''}`

  return (
    <div className="card">
      <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-ouro">
        <Bookmark size={14} fill="currentColor" /> Meu marcador na Bíblia
      </p>
      <p className="mt-1 font-display text-2xl">{ref}</p>
      <Link to={destino} className="btn-suave mt-3">Continuar de onde parei</Link>
    </div>
  )
}