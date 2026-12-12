export type Modo = 'auto' | 'claro' | 'escuro'

const consulta = () =>
  typeof window !== 'undefined' && typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-color-scheme: dark)')
    : null

export function modoSalvo(): Modo {
  try {
    const m = localStorage.getItem('modo')
    return m === 'claro' || m === 'escuro' ? m : 'auto'
  } catch { return 'auto' }
}

let forcado = false // a tela de login pede para ficar sempre clara

function pintar(m: Modo) {
  const escuro = !forcado && (m === 'escuro' || (m === 'auto' && !!consulta()?.matches))
  document.documentElement.dataset.modo = escuro ? 'escuro' : 'claro'
}

export function aplicarModo(m: Modo) {
  try { localStorage.setItem('modo', m) } catch { /* sem armazenamento: tudo bem */ }
  pintar(m)
}

// Mantém a tela clara enquanto estiver montada; devolve a função que desfaz
export function forcarClaro() {
  forcado = true
  pintar(modoSalvo())
  return () => { forcado = false; pintar(modoSalvo()) }
}

// ao carregar o app e quando o celular trocar de claro para escuro
if (typeof document !== 'undefined') {
  pintar(modoSalvo())
  consulta()?.addEventListener?.('change', () => pintar(modoSalvo()))
}