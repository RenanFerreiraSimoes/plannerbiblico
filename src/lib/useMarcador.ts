import { useEffect, useState } from 'react'
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'
import { useAuth } from './AuthContext'
import { LIVROS } from './plano'

export interface Marcador { l: number; c: number; v?: number }

/** undefined = carregando, null = sem marcador */
export function useMarcador() {
  const { user } = useAuth()
  const uid = user?.uid
  const [marcador, setMarcador] = useState<Marcador | null | undefined>(undefined)

  useEffect(() => {
    if (!uid) return
    return onSnapshot(
      doc(db, 'users', uid, 'marcador', 'atual'),
      s => {
        const d = s.data()
        const ok =
          d &&
          Number.isInteger(d.l) && d.l >= 0 && d.l < LIVROS.length &&
          Number.isInteger(d.c) && d.c >= 1 && d.c <= LIVROS[d.l].caps
        if (!ok) return setMarcador(null)
        setMarcador({ l: d.l, c: d.c, ...(Number.isInteger(d.v) && d.v > 0 ? { v: d.v } : {}) })
      },
      () => setMarcador(null),
    )
  }, [uid])

  const salvar = (m: Marcador) =>
    setDoc(doc(db, 'users', uid!, 'marcador', 'atual'), {
      l: m.l,
      c: m.c,
      ...(m.v ? { v: m.v } : {}),
      atualizadoEm: serverTimestamp(),
    })

  const remover = () => deleteDoc(doc(db, 'users', uid!, 'marcador', 'atual'))

  return { marcador, salvar, remover }
}