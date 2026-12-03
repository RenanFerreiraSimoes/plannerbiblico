import { Heart } from 'lucide-react'
import { useReencontro } from '../lib/useReencontro'
import { dataLonga, diffDias, hojeISO } from '../lib/datas'

export default function Reencontro() {
  const data = useReencontro()
  if (!data) return null

  const dias = diffDias(hojeISO(), data)
  if (dias < 0) return null

  return (
    <div className="card bg-gradient-to-br from-blush-100 to-nude/60 text-center">
      <p className="flex items-center justify-center gap-2 text-xs uppercase tracking-widest text-ouro">
        <Heart size={14} fill="currentColor" /> Contagem para o nosso reencontro
      </p>
      {dias === 0 ? (
        <p className="mt-3 font-display text-4xl text-blush-600">Hoje é o dia! 🤍</p>
      ) : (
        <>
          <p className="mt-3 font-display text-6xl text-blush-600">{dias}</p>
          <p className="font-display text-xl italic text-tinta/80">
            {dias === 1 ? 'Falta 1 dia para te ver 🤍' : `Faltam ${dias} dias para te ver 🤍`}
          </p>
        </>
      )}
      <p className="mt-2 text-sm capitalize text-tinta/60">{dataLonga(data)}</p>
    </div>
  )
}