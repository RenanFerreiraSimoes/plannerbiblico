import { useEffect, useMemo, useRef, useState } from 'react'
import { collection, doc, onSnapshot, query, serverTimestamp, setDoc, where } from 'firebase/firestore'
import { db } from './firebase'
import { useAuth } from './AuthContext'
import { useProgresso } from './useProgresso'
import { hojeISO } from './datas'
import { avaliar, condicao, conquista, progresso, type Gatilho, type Situacao } from './marcos'


export interface Carta {
  id: string
  titulo: string
  texto: string
  liberarEm?: string
  de?: string
  gatilho?: Gatilho | null
  meta?: number | null
}


export interface CartaVista extends Carta {
  aberta: boolean
  abertaEm: string // data (AAAA-MM-DD) em que abriu
  porMarco: boolean
  situacao: Situacao
  condicao: string
  conquista: string
  progresso: string
}


export function useCartas() {
  const { user } = useAuth()
  const { feitos, pronto } = useProgresso()
  const [cartas, setCartas] = useState<Carta[] | null>(null)
  const [registro, setRegistro] = useState<Map<string, string> | null>(null)
  const [erro, setErro] = useState('')
  const gravando = useRef(new Set<string>())


  useEffect(() => {
    if (!user) return
    const u1 = onSnapshot(
      query(collection(db, 'cartas'), where('para', '==', user.uid)),
      s => setCartas(s.docs.map(d => ({ id: d.id, ...(d.data() as Omit<Carta, 'id'>) }))),
      () => setErro('Não foi possível carregar as cartas.'),
    )
    // cartas por marco que já abriram (ficam abertas para sempre)
    const u2 = onSnapshot(
      collection(db, 'users', user.uid, 'cartasAbertas'),
      s => setRegistro(new Map(s.docs.map(d => [d.id, (d.data().data as string) ?? '']))),
      () => setRegistro(new Map()),
    )
    return () => { u1(); u2() }
  }, [user])


  const hoje = hojeISO()


  const lista = useMemo<CartaVista[] | null>(() => {
    if (!cartas || !registro || !pronto) return null
    return cartas
      .map(c => {
        const situacao = avaliar(c, feitos, hoje)
        const porMarco = !!c.gatilho && c.gatilho !== 'data'
        const gravada = registro.get(c.id)
        const aberta = porMarco ? gravada !== undefined || situacao.aberta : situacao.aberta
        const abertaEm = porMarco ? gravada || hoje : c.liberarEm ?? ''
        return { ...c, aberta, abertaEm, porMarco, situacao, condicao: condicao(c), conquista: conquista(c), progresso: progresso(c, situacao) }
      })
      .sort((a, b) => {
        if (a.aberta !== b.aberta) return a.aberta ? -1 : 1
        if (a.aberta) return b.abertaEm.localeCompare(a.abertaEm)
        return (a.liberarEm || '9999').localeCompare(b.liberarEm || '9999')
      })
  }, [cartas, registro, pronto, feitos, hoje])


  // quando uma carta por marco abre, guarda isso para ela nunca mais fechar
  useEffect(() => {
    if (!user || !lista) return
    lista.forEach(c => {
      if (!c.porMarco || !c.aberta || registro?.has(c.id) || gravando.current.has(c.id)) return
      gravando.current.add(c.id)
      setDoc(doc(db, 'users', user.uid, 'cartasAbertas', c.id), { data: hojeISO(), criadoEm: serverTimestamp() })
        .catch(() => gravando.current.delete(c.id))
    })
  }, [lista, registro, user])


  return { lista, erro }
}