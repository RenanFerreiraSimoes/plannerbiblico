import { useEffect, useState } from 'react'
import { deleteDoc, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from './firebase'

const ref = () => doc(db, 'avisos', 'reencontro')

/** undefined = carregando, null = sem data definida, string = 'YYYY-MM-DD' */
export function useReencontro() {
  const [data, setData] = useState<string | null | undefined>(undefined)
  useEffect(
    () =>
      onSnapshot(
        ref(),
        s => setData(s.exists() ? (s.data().data as string) : null),
        () => setData(null),
      ),
    [],
  )
  return data
}

export const salvarReencontro = (data: string) =>
  setDoc(ref(), { data, atualizadoEm: serverTimestamp() })

export const removerReencontro = () => deleteDoc(ref())