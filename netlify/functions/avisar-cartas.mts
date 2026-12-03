import { agoraBrasilia, enviarParaUsuario, iniciar } from '../lib/push'


// Roda a cada 15 minutos
export const config = { schedule: '*/15 * * * *' }


// Só avisa entre 8h e 21h (horário de Brasília)
const INICIO = 8 * 60
const FIM = 21 * 60


export default async () => {
  const db = iniciar()
  const { data: hoje, minutos } = agoraBrasilia()
  if (minutos < INICIO || minutos > FIM) return new Response('fora do horário')


  const cartas = await db.collection('cartas').where('liberarEm', '==', hoje).get()
  let enviados = 0


  for (const c of cartas.docs) {
    try {
      const carta = c.data()
      if (carta.avisadaEm || typeof carta.para !== 'string') continue


      // só avisa quem está com os lembretes ligados
      const usuario = (await db.collection('users').doc(carta.para).get()).data()
      if (!usuario || usuario.lembreteAtivo !== true) continue


      const nome = typeof usuario.nome === 'string' && usuario.nome ? usuario.nome : 'querida'
      const r = await enviarParaUsuario(db, carta.para, {
        titulo: '365 Dias com Deus',
        corpo: `${nome}, chegou uma carta para você. 🤍`,
        url: '/cartas',
        tag: 'carta',
      })


      if (r.enviados > 0) {
        await c.ref.update({ avisadaEm: hoje })
        enviados++
      }
    } catch (e) {
      console.error('Erro ao avisar carta', c.id, e)
    }
  }


  console.log(`Cartas: ${enviados} aviso(s) em ${hoje}`)
  return new Response('ok')
}