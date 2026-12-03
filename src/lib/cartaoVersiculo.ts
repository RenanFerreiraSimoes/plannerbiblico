export type Formato = 'quadrado' | 'story'
export type Estilo = 'claro' | 'colorido' | 'escuro'


export const FORMATOS: Record<Formato, { w: number; h: number; nome: string }> = {
  quadrado: { w: 1080, h: 1080, nome: 'Quadrado' },
  story: { w: 1080, h: 1920, nome: 'Story' },
}


export const ESTILOS: { id: Estilo; nome: string }[] = [
  { id: 'claro', nome: 'Claro' },
  { id: 'colorido', nome: 'Colorido' },
  { id: 'escuro', nome: 'Escuro' },
]


interface Opcoes { texto: string; referencia: string; formato: Formato; estilo: Estilo }


const FONTE = '"Cormorant Garamond", Georgia, serif'
const FONTE_SECUNDARIA = 'Inter, system-ui, sans-serif'


// lê as cores do tema que ela escolheu (com cores padrão de reserva)
function pegar(nome: string, padrao: string) {
  const v = getComputedStyle(document.documentElement).getPropertyValue(nome).trim()
  return v || padrao
}


function cores(estilo: Estilo) {
  const marfim = pegar('--color-marfim', '#fbf6ef')
  const suave = pegar('--color-blush-100', '#f9dde2')
  const forte = pegar('--color-blush-600', '#b8607a')
  const ouro = pegar('--color-ouro', '#b99a5b')
  const tinta = pegar('--color-tinta', '#3b2f2f')
  if (estilo === 'escuro') return { de: forte, ate: tinta, texto: marfim, ref: suave, detalhe: ouro }
  if (estilo === 'colorido') return { de: suave, ate: marfim, texto: tinta, ref: forte, detalhe: ouro }
  return { de: marfim, ate: marfim, texto: tinta, ref: forte, detalhe: ouro }
}


function quebrar(ctx: CanvasRenderingContext2D, texto: string, largura: number) {
  const palavras = texto.split(/\s+/).filter(Boolean)
  const linhas: string[] = []
  let atual = ''
  for (const p of palavras) {
    const teste = atual ? `${atual} ${p}` : p
    if (atual && ctx.measureText(teste).width > largura) {
      linhas.push(atual)
      atual = p
    } else atual = teste
  }
  if (atual) linhas.push(atual)
  return linhas
}


function ornamento(ctx: CanvasRenderingContext2D, x: number, y: number, cor: string) {
  ctx.fillStyle = cor
  ctx.strokeStyle = cor
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(x - 110, y); ctx.lineTo(x - 24, y)
  ctx.moveTo(x + 24, y); ctx.lineTo(x + 110, y)
  ctx.stroke()
  ctx.beginPath()
  ctx.moveTo(x, y - 9); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 9); ctx.lineTo(x - 9, y)
  ctx.closePath()
  ctx.fill()
}


export async function desenharCartao(canvas: HTMLCanvasElement, op: Opcoes, valido: () => boolean = () => true) {
  try {
    await Promise.all([
      document.fonts.load(`500 48px ${FONTE}`),
      document.fonts.load(`600 30px ${FONTE_SECUNDARIA}`),
    ])
  } catch { /* usa a fonte padrão do aparelho */ }
  if (!valido()) return


  const { w, h } = FORMATOS[op.formato]
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Seu navegador não conseguiu criar a imagem.')
  const c = cores(op.estilo)


  // fundo e moldura
  const fundo = ctx.createLinearGradient(0, 0, 0, h)
  fundo.addColorStop(0, c.de)
  fundo.addColorStop(1, c.ate)
  ctx.fillStyle = fundo
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = c.detalhe
  ctx.lineWidth = 3
  ctx.strokeRect(48, 48, w - 96, h - 96)
  ctx.lineWidth = 1
  ctx.strokeRect(64, 64, w - 128, h - 128)


  // área do texto
  const largura = w - 280
  const topo = op.formato === 'story' ? 520 : 250
  const base = op.formato === 'story' ? 1400 : 820
  const altura = base - topo
  const corpo = `“${op.texto.trim()}”`


  // encolhe a letra até o texto caber
  let tam = 78
  let linhas: string[] = []
  do {
    tam -= 2
    ctx.font = `500 ${tam}px ${FONTE}`
    linhas = quebrar(ctx, corpo, largura)
  } while (linhas.length * tam * 1.3 > altura && tam > 30)


  // se ainda não couber, corta o final com reticências
  const max = Math.floor(altura / (tam * 1.3))
  if (linhas.length > max) {
    linhas = linhas.slice(0, max)
    let ultima = linhas[max - 1].replace(/[\s,.;:!?”]+$/, '')
    while (ultima && ctx.measureText(`${ultima}…”`).width > largura) {
      ultima = ultima.slice(0, Math.max(0, ultima.lastIndexOf(' ')))
    }
    linhas[max - 1] = `${ultima}…”`
  }


  const alturaLinha = tam * 1.3
  const total = linhas.length * alturaLinha
  const y0 = topo + (altura - total) / 2


  ornamento(ctx, w / 2, y0 - 60, c.detalhe)


  ctx.fillStyle = c.texto
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `500 ${tam}px ${FONTE}`
  linhas.forEach((l, i) => ctx.fillText(l, w / 2, y0 + alturaLinha * (i + 0.5)))


  // referência
  const yRef = y0 + total + 85
  ctx.fillStyle = c.detalhe
  ctx.fillRect(w / 2 - 50, yRef - 48, 100, 2)
  ctx.fillStyle = c.ref
  ctx.font = `600 36px ${FONTE_SECUNDARIA}`
  ctx.fillText(op.referencia, w / 2, yRef)


  // rodapé
  ctx.fillStyle = c.detalhe
  ctx.font = `500 24px ${FONTE_SECUNDARIA}`
  if ('letterSpacing' in ctx) (ctx as unknown as { letterSpacing: string }).letterSpacing = '6px'
  ctx.fillText('365 DIAS COM DEUS', w / 2, h - 120)
}


export function blobDoCanvas(canvas: HTMLCanvasElement) {
  return new Promise<Blob>((ok, falha) =>
    canvas.toBlob(b => (b ? ok(b) : falha(new Error('Não foi possível criar a imagem.'))), 'image/png'))
}