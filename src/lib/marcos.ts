import { LIVROS, PLANO } from './plano'
import { somarDias } from './datas'


export type Gatilho = 'data' | 'dias' | 'livro' | 'sequencia'


export const GATILHOS: { id: Gatilho; nome: string }[] = [
  { id: 'data', nome: 'Em uma data' },
  { id: 'dias', nome: 'Ao completar N dias de leitura' },
  { id: 'livro', nome: 'Ao terminar um livro' },
  { id: 'sequencia', nome: 'Ao ler N dias seguidos' },
]


export interface Regra {
  gatilho?: Gatilho | null
  meta?: number | null // dias (ou sequência); para "livro", é o índice do livro
  liberarEm?: string
}


export interface Situacao { aberta: boolean; atual: number; total: number }


// maior número de dias seguidos (em datas diferentes) em que ela concluiu a leitura
export function maiorSequencia(feitos: Map<number, string>) {
  const datas = [...new Set(feitos.values())].sort()
  let melhor = 0
  let atual = 0
  for (let i = 0; i < datas.length; i++) {
    atual = i > 0 && datas[i] === somarDias(datas[i - 1], 1) ? atual + 1 : 1
    if (atual > melhor) melhor = atual
  }
  return melhor
}


function diasDoLivro(idx: number) {
  return PLANO.filter(d => d.livroIdx === idx).map(d => d.dia)
}


const meta = (r: Regra) => (typeof r.meta === 'number' ? r.meta : 0)
const gatilho = (r: Regra): Gatilho => r.gatilho ?? 'data'
const plural = (n: number) => (n === 1 ? 'dia' : 'dias')


export function avaliar(r: Regra, feitos: Map<number, string>, hoje: string): Situacao {
  const m = meta(r)
  switch (gatilho(r)) {
    case 'dias':
      return { aberta: m > 0 && feitos.size >= m, atual: feitos.size, total: m }
    case 'sequencia': {
      const s = maiorSequencia(feitos)
      return { aberta: m > 0 && s >= m, atual: s, total: m }
    }
    case 'livro': {
      const dias = diasDoLivro(m)
      const feitosDoLivro = dias.filter(d => feitos.has(d)).length
      return { aberta: dias.length > 0 && feitosDoLivro === dias.length, atual: feitosDoLivro, total: dias.length }
    }
    default:
      return { aberta: !!r.liberarEm && r.liberarEm <= hoje, atual: 0, total: 0 }
  }
}


// texto da carta trancada
export function condicao(r: Regra) {
  const m = meta(r)
  switch (gatilho(r)) {
    case 'dias': return `Abre quando você completar ${m} ${plural(m)} de leitura`
    case 'sequencia': return `Abre quando você ler ${m} ${plural(m)} seguidos`
    case 'livro': return `Abre quando você terminar a leitura de ${LIVROS[m]?.nome ?? 'um livro'}`
    default: return ''
  }
}


// texto da carta já aberta
export function conquista(r: Regra) {
  const m = meta(r)
  switch (gatilho(r)) {
    case 'dias': return `Você completou ${m} ${plural(m)} de leitura`
    case 'sequencia': return `Você leu ${m} ${plural(m)} seguidos`
    case 'livro': return `Você terminou a leitura de ${LIVROS[m]?.nome ?? 'um livro'}`
    default: return ''
  }
}


export function progresso(r: Regra, s: Situacao) {
  switch (gatilho(r)) {
    case 'dias': return `${s.atual} de ${s.total} dias de leitura`
    case 'sequencia': return `Sua maior sequência até agora: ${s.atual} de ${s.total}`
    case 'livro': return `${s.atual} de ${s.total} dias de ${LIVROS[meta(r)]?.nome ?? 'leitura'}`
    default: return ''
  }
}