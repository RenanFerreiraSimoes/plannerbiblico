import { MAPAS_GENESIS } from './mapas/genesis'

export interface ModeloMapa {
  c: string                    // ideia central
  g: [string, string[]][]      // ramos: [ideia principal, ideias ligadas]
}

const TODOS: Record<string, ModeloMapa> = {
  ...MAPAS_GENESIS,
}

export const mapaPronto = (abrev: string, cap: number): ModeloMapa | undefined => TODOS[`${abrev} ${cap}`]