import { useEffect, useState } from 'react'
import { doc, getDoc, increment, serverTimestamp, setDoc } from 'firebase/firestore'
import { Trophy } from 'lucide-react'
import { db } from '../lib/firebase'
import { useAuth } from '../lib/AuthContext'
import { LIVROS } from '../lib/plano'
import { QUIZZES, type Pergunta } from '../data/quizzes'

interface Opcao { t: string; ok: boolean }
interface Rodada { p: string; e: string; opcoes: Opcao[] }

function embaralhar<T>(a: T[]): T[] {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}

function preparar(qs: Pergunta[]): Rodada[] {
  return embaralhar(qs).map(q => ({
    p: q.p,
    e: q.e,
    opcoes: embaralhar<Opcao>([{ t: q.certa, ok: true }, ...q.erradas.map(t => ({ t, ok: false }))]),
  }))
}

export default function Quiz({ livroIdx }: { livroIdx: number }) {
  const { user } = useAuth()
  const livro = LIVROS[livroIdx]
  const perguntas = QUIZZES[livroIdx]
  const [fase, setFase] = useState<'inicio' | 'jogando' | 'fim'>('inicio')
  const [rodada, setRodada] = useState<Rodada[]>([])
  const [i, setI] = useState(0)
  const [escolha, setEscolha] = useState<number | null>(null)
  const [acertos, setAcertos] = useState(0)
  const [melhor, setMelhor] = useState<number | null>(null)
  const [erroSalvar, setErroSalvar] = useState(false)

  const refDoc = () => doc(db, 'users', user!.uid, 'quizzes', String(livroIdx))

  useEffect(() => {
    getDoc(refDoc())
      .then(s => setMelhor(s.exists() ? (s.data().melhor as number) : null))
      .catch(() => {})
  }, [livroIdx])

  if (!perguntas) return null

  function comecar() {
    setRodada(preparar(perguntas))
    setI(0); setEscolha(null); setAcertos(0); setErroSalvar(false)
    setFase('jogando')
  }

  function responder(idx: number) {
    if (escolha !== null) return
    setEscolha(idx)
    if (rodada[i].opcoes[idx].ok) setAcertos(a => a + 1)
  }

  function proxima() {
    if (i + 1 < rodada.length) {
      setI(i + 1)
      setEscolha(null)
      return
    }
    const novoMelhor = Math.max(melhor ?? 0, acertos)
    setMelhor(novoMelhor)
    setFase('fim')
    setDoc(
      refDoc(),
      { livroIdx, total: rodada.length, ultima: acertos, melhor: novoMelhor, tentativas: increment(1), atualizadoEm: serverTimestamp() },
      { merge: true },
    ).catch(() => setErroSalvar(true))
  }

  const total = perguntas.length

  return (
    <div className="card space-y-4">
      <div className="flex items-center gap-2">
        <Trophy size={20} className="text-ouro" />
        <h3 className="font-display text-2xl text-blush-600">Quiz de {livro.nome}</h3>
      </div>

      {fase === 'inicio' && (
        <div className="space-y-3">
          <p className="text-sm text-tinta/70">
            Você chegou ao fim de {livro.nome}. Vamos ver o que ficou no coração? São {total} perguntas, e depois de
            cada resposta você vê uma explicação.
          </p>
          {melhor !== null && <p className="text-sm text-ouro">Seu melhor resultado: {melhor} de {total}</p>}
          <button type="button" className="btn" onClick={comecar}>{melhor !== null ? 'Fazer de novo' : 'Começar o quiz'}</button>
        </div>
      )}

      {fase === 'jogando' && rodada[i] && (
        <div className="space-y-3">
          <p className="text-xs uppercase tracking-widest text-ouro">Pergunta {i + 1} de {rodada.length}</p>
          <p className="font-medium">{rodada[i].p}</p>
          <div className="space-y-2">
            {rodada[i].opcoes.map((o, idx) => {
              const respondido = escolha !== null
              let estilo = 'border-blush-100 bg-white hover:bg-blush-50'
              if (respondido && o.ok) estilo = 'border-green-400 bg-green-50'
              else if (respondido && idx === escolha) estilo = 'border-red-300 bg-red-50'
              else if (respondido) estilo = 'border-blush-100 bg-white opacity-60'
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={respondido}
                  onClick={() => responder(idx)}
                  className={`w-full rounded-xl border p-3 text-left text-sm transition ${estilo}`}
                >
                  {o.t}
                </button>
              )
            })}
          </div>
          {escolha !== null && (
            <div className="space-y-3">
              <p className={`text-sm font-medium ${rodada[i].opcoes[escolha].ok ? 'text-green-700' : 'text-red-700'}`}>
                {rodada[i].opcoes[escolha].ok ? 'Isso mesmo! 🤍' : 'Não foi dessa vez.'}
              </p>
              <p className="rounded-xl bg-blush-50 p-3 text-sm text-tinta/80">{rodada[i].e}</p>
              <button type="button" className="btn" onClick={proxima}>
                {i + 1 < rodada.length ? 'Próxima pergunta' : 'Ver resultado'}
              </button>
            </div>
          )}
        </div>
      )}

      {fase === 'fim' && (
        <div className="space-y-3 text-center">
          <p className="font-display text-6xl text-blush-600">{acertos}<span className="text-3xl text-tinta/50"> / {total}</span></p>
          <p className="font-display text-xl italic">
            {acertos === total
              ? 'Perfeito! Você guardou muito bem o que leu. 🤍'
              : acertos >= Math.ceil(total * 0.7)
                ? 'Muito bem! A Palavra está criando raízes. 🌿'
                : 'Vale reler com calma os devocionais deste livro. Cada leitura fixa um pouco mais. 🤍'}
          </p>
          {melhor !== null && <p className="text-sm text-tinta/60">Melhor resultado: {melhor} de {total}</p>}
          {erroSalvar && <p className="text-sm text-red-700">Não foi possível salvar o resultado.</p>}
          <button type="button" className="btn-suave" onClick={comecar}>Fazer de novo</button>
        </div>
      )}
    </div>
  )
}