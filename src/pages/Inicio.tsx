import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BookMarked, BookOpen, CalendarDays, Check, Flame, Heart, Library, ListChecks, Pencil, Star, Trophy } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { useProgresso, sequenciaAtual } from '../lib/useProgresso'
import { PLANO, LIVROS, TOTAL_DIAS, TOTAL_CAPS, idxLivro, rotulo, qtdCaps } from '../lib/plano'
import { textoVersiculo, traducaoEfetiva } from '../lib/biblia'
import { dataLonga, hojeISO, diffDias } from '../lib/datas'
import { Ramo } from '../components/Ramo'
import CartaDeHoje from '../components/CartaDeHoje'
import Reencontro from '../components/Reencontro'
import ContinuarBiblia from '../components/ContinuarBiblia'
import Avatar from '../components/Avatar'


// [livro, capítulo, versículo]
const VERSICULOS: [string, number, number][] = [
  ['Jr', 29, 11], ['Sl', 23, 1], ['Is', 41, 10], ['Pv', 3, 5], ['Js', 1, 9], ['Sl', 119, 105],
  ['Rm', 8, 28], ['Mt', 11, 28], ['Sl', 46, 1], ['Lm', 3, 22], ['1Pe', 5, 7], ['Fp', 4, 13],
]

const ATALHOS = [
  { to: '/biblia', nome: 'Bíblia', Icone: BookMarked },
  { to: '/diario', nome: 'Diário', Icone: Pencil },
  { to: '/oracoes', nome: 'Orações', Icone: Heart },
  { to: '/plano', nome: 'Plano', Icone: ListChecks },
  { to: '/calendario', nome: 'Calendário', Icone: CalendarDays },
  { to: '/favoritos', nome: 'Favoritos', Icone: Star },
  { to: '/jornada', nome: 'Jornada', Icone: Trophy },
  { to: '/biblioteca', nome: 'Biblioteca', Icone: Library },
]


function VersiculoDoDia({ traducao }: { traducao: string }) {
  const [texto, setTexto] = useState('')
  const dia = diffDias('2024-01-01', hojeISO())
  const [ab, cap, v] = VERSICULOS[dia % VERSICULOS.length]
  const livro = idxLivro(ab)
  useEffect(() => { textoVersiculo(traducao, livro, cap, v).then(setTexto).catch(() => setTexto('')) }, [traducao, livro, cap, v])
  return (
    <div className="card relative flex flex-col justify-center overflow-hidden text-center">
      <span aria-hidden className="pointer-events-none absolute -top-4 left-4 select-none font-display text-9xl leading-none text-blush-100">“</span>
      <p className="relative text-xs uppercase tracking-widest text-ouro">Versículo do dia</p>
      <p className="relative mt-3 font-display text-2xl italic leading-snug">{texto ? `“${texto}”` : '…'}</p>
      <p className="relative mt-3 text-sm text-tinta/60">{LIVROS[livro].nome} {cap}:{v}</p>
    </div>
  )
}


function Anel({ pct }: { pct: number }) {
  const r = 34
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-24 w-24 shrink-0">
      <svg viewBox="0 0 80 80" className="h-full w-full -rotate-90">
        <circle cx="40" cy="40" r={r} fill="none" strokeWidth="7" className="stroke-blush-100" />
        <circle cx="40" cy="40" r={r} fill="none" strokeWidth="7" strokeLinecap="round"
          className="stroke-ouro transition-all duration-700"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <p className="font-display text-2xl leading-none text-blush-600">{pct}%</p>
          <p className="text-[10px] text-tinta/60">da Bíblia</p>
        </div>
      </div>
    </div>
  )
}


export default function Inicio() {
  const { perfil } = useAuth()
  const { feitos, pronto } = useProgresso()
  const concluidos = feitos.size
  const proximo = PLANO.find(d => !feitos.has(d.dia)) ?? PLANO[TOTAL_DIAS - 1]
  const capsLidos = [...feitos.keys()].reduce((s, d) => s + qtdCaps(PLANO[d - 1]), 0)
  const pct = Math.round((capsLidos / TOTAL_CAPS) * 100)

  const hora = new Date().getHours()
  const saudacao = hora < 12 ? 'Bom dia' : hora < 18 ? 'Boa tarde' : 'Boa noite'


  return (
    <div className="flex flex-col gap-6">
      {/* abertura */}
      <div className="card relative overflow-hidden bg-gradient-to-br from-blush-100 to-nude/60">
        <div aria-hidden className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/50 blur-2xl" />
        <div aria-hidden className="pointer-events-none absolute -bottom-12 -left-8 h-40 w-40 rounded-full bg-ouro/15 blur-2xl" />
        <div className="relative flex items-center gap-4">
          <Avatar foto={perfil!.foto} nome={perfil!.nome} tamanho={72} />
          <div>
            <p className="text-sm capitalize text-tinta/60">{dataLonga(hojeISO())}</p>
            <h1 className="titulo">{saudacao}, {perfil!.nome}</h1>
            <Ramo className="mt-1 w-28 text-ouro" />
          </div>
        </div>
        <p className="relative mt-5 font-display text-xl italic leading-snug text-tinta/80">
          Para a Sabrina, que este ano seja de muita intimidade com Deus. Mesmo de longe, estou orando por você. 🤍
        </p>
      </div>

      {/* avisos especiais: somem quando não há nada */}
      <div className="flex flex-col gap-6 empty:hidden">
        <Reencontro />
        <CartaDeHoje />
      </div>

      {/* leitura de hoje + versículo */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="card">
          <p className="text-xs uppercase tracking-widest text-ouro">Sua leitura · Dia {proximo.dia}</p>
          <div className="mt-3 flex items-center gap-4">
            <Anel pct={pct} />
            <div className="min-w-0">
              <p className="font-display text-3xl leading-tight">{rotulo(proximo)}</p>
              <Link to={`/dia/${proximo.dia}`} className="btn mt-3">Continuar minha leitura</Link>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-blush-100 pt-4 text-center">
            <Num Icone={Check} valor={pronto ? concluidos : '–'} rotulo="dias feitos" />
            <Num Icone={Flame} valor={pronto ? sequenciaAtual(feitos) : '–'} rotulo="seguidos" />
            <Num Icone={BookOpen} valor={pronto ? capsLidos : '–'} rotulo="capítulos" />
          </div>
        </div>

        <VersiculoDoDia traducao={traducaoEfetiva(perfil!.traducao)} />
      </div>

      <ContinuarBiblia />

      {/* atalhos */}
      <div>
        <h2 className="mb-3 font-display text-2xl text-blush-600">Para onde vamos?</h2>
        <div className="grid grid-cols-4 gap-3">
          {ATALHOS.map(({ to, nome, Icone }) => (
            <Link key={to} to={to}
              className="flex flex-col items-center gap-2 rounded-2xl border border-blush-100 bg-white/80 px-1 py-4 text-center text-xs text-tinta/80 transition hover:-translate-y-0.5 hover:bg-blush-50">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-blush-100 text-blush-600"><Icone size={20} /></span>
              {nome}
            </Link>
          ))}
        </div>
      </div>

      {/* fecho */}
      <div className="card bg-gradient-to-br from-blush-100 to-nude/60 text-center">
        <p className="font-display text-2xl italic leading-snug text-blush-600">
          “365 dias para conhecer mais a Palavra, aprofundar minha fé e caminhar cada dia mais perto de Deus.”
        </p>
      </div>
    </div>
  )
}


function Num({ Icone, valor, rotulo }: { Icone: typeof Check; valor: number | string; rotulo: string }) {
  return (
    <div>
      <Icone size={16} className="mx-auto text-ouro" />
      <p className="font-display text-3xl text-blush-600">{valor}</p>
      <p className="text-xs text-tinta/60">{rotulo}</p>
    </div>
  )
}