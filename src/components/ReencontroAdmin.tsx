import { useEffect, useState } from 'react'
import { Heart } from 'lucide-react'
import { removerReencontro, salvarReencontro, useReencontro } from '../lib/useReencontro'

export default function ReencontroAdmin() {
  const atual = useReencontro()
  const [data, setData] = useState('')
  const [ocupado, setOcupado] = useState(false)
  const [msg, setMsg] = useState<{ texto: string; ok: boolean } | null>(null)

  useEffect(() => { if (atual) setData(atual) }, [atual])

  function mostrar(texto: string, ok: boolean) {
    setMsg({ texto, ok })
    setTimeout(() => setMsg(null), ok ? 2500 : 6000)
  }

  async function salvar() {
    if (!data) return mostrar('Escolha uma data.', false)
    setOcupado(true)
    try { await salvarReencontro(data); mostrar('Data salva ✓', true) }
    catch { mostrar('Não foi possível salvar. Confira se as regras do Firestore foram publicadas.', false) }
    finally { setOcupado(false) }
  }

  async function remover() {
    setOcupado(true)
    try { await removerReencontro(); setData(''); mostrar('Contagem removida.', true) }
    catch { mostrar('Não foi possível remover.', false) }
    finally { setOcupado(false) }
  }

  return (
    <div className="card space-y-3">
      <label className="flex items-center gap-2 text-sm text-tinta/70">
        <Heart size={16} /> Data do reencontro (aparece no Início da Sabrina)
      </label>
      <input type="date" className="campo" value={data} onChange={e => setData(e.target.value)} />
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn" disabled={ocupado} onClick={salvar}>Salvar data</button>
        {atual ? (
          <button type="button" className="btn-suave" disabled={ocupado} onClick={remover}>Remover contagem</button>
        ) : null}
      </div>
      {msg && <p className={`text-sm ${msg.ok ? 'text-green-700' : 'text-red-700'}`}>{msg.texto}</p>}
      <p className="text-xs text-tinta/50">Só a conta administradora vê este campo. Depois da data, o cartão some sozinho.</p>
    </div>
  )
}