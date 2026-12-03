import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Download, Share2, X } from 'lucide-react'
import { ESTILOS, FORMATOS, blobDoCanvas, desenharCartao, type Estilo, type Formato } from '../lib/cartaoVersiculo'


interface Props { texto: string; referencia: string; onFechar: () => void }


export default function CartaoVersiculo({ texto, referencia, onFechar }: Props) {
  const tela = useRef<HTMLCanvasElement>(null)
  const [formato, setFormato] = useState<Formato>('quadrado')
  const [estilo, setEstilo] = useState<Estilo>('claro')
  const [pronto, setPronto] = useState(false)
  const [aviso, setAviso] = useState('')


  useEffect(() => {
    let vivo = true
    setPronto(false)
    setAviso('')
    if (tela.current) {
      desenharCartao(tela.current, { texto, referencia, formato, estilo }, () => vivo)
        .then(() => { if (vivo) setPronto(true) })
        .catch(e => { if (vivo) setAviso(e instanceof Error ? e.message : 'Não foi possível criar a imagem.') })
    }
    return () => { vivo = false }
  }, [texto, referencia, formato, estilo])


  useEffect(() => {
    const tecla = (e: KeyboardEvent) => { if (e.key === 'Escape') onFechar() }
    window.addEventListener('keydown', tecla)
    return () => window.removeEventListener('keydown', tecla)
  }, [onFechar])


  async function baixar() {
    if (!tela.current) return
    try {
      const blob = await blobDoCanvas(tela.current)
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'versiculo.png'
      a.click()
      setTimeout(() => URL.revokeObjectURL(url), 3000)
      setAviso('Imagem salva.')
    } catch (e) {
      setAviso(e instanceof Error ? e.message : 'Não foi possível salvar a imagem.')
    }
  }


  async function compartilhar() {
    if (!tela.current) return
    try {
      const blob = await blobDoCanvas(tela.current)
      const arquivo = new File([blob], 'versiculo.png', { type: 'image/png' })
      if (navigator.canShare?.({ files: [arquivo] })) await navigator.share({ files: [arquivo] })
      else await baixar()
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') return // ela fechou o menu
      setAviso('Não foi possível compartilhar. Tente "Baixar".')
    }
  }


  const botao = (ativo: boolean) =>
    `rounded-2xl px-3 py-2 text-xs transition ${ativo ? 'bg-blush-100 font-medium text-blush-600' : 'bg-white text-tinta/60 hover:bg-blush-50'}`


  return createPortal(
    <div className="fixed inset-0 z-40 overflow-y-auto bg-black/50 p-4" onClick={onFechar}>
      <div className="mx-auto my-4 max-w-lg space-y-4 rounded-3xl bg-white p-5 shadow-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl text-blush-600">Cartão do versículo</h2>
          <button aria-label="Fechar" onClick={onFechar} className="rounded-full p-1 text-tinta/50 hover:bg-blush-50"><X size={18} /></button>
        </div>


        <div className="relative">
          <canvas ref={tela} className={`mx-auto block h-auto max-h-[52vh] w-auto max-w-full rounded-xl shadow ${pronto ? '' : 'opacity-40'}`} />
          {!pronto && !aviso && <p className="absolute inset-0 grid place-items-center text-sm text-tinta/60">Criando…</p>}
        </div>


        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-tinta/50">Formato</span>
          {(Object.keys(FORMATOS) as Formato[]).map(f => (
            <button key={f} onClick={() => setFormato(f)} className={botao(formato === f)}>{FORMATOS[f].nome}</button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-tinta/50">Estilo</span>
          {ESTILOS.map(e => (
            <button key={e.id} onClick={() => setEstilo(e.id)} className={botao(estilo === e.id)}>{e.nome}</button>
          ))}
        </div>


        {aviso && <p className="text-sm text-blush-600">{aviso}</p>}


        <div className="flex gap-2">
          <button disabled={!pronto} onClick={compartilhar} className="btn flex-1 disabled:opacity-40"><Share2 size={16} /> Compartilhar</button>
          <button disabled={!pronto} onClick={baixar} className="btn-suave flex flex-1 items-center justify-center gap-1 disabled:opacity-40"><Download size={16} /> Baixar</button>
        </div>
      </div>
    </div>,
    document.body,
  )
}