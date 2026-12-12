import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../lib/AuthContext'
import { Ramo } from '../components/Ramo'
import { forcarClaro } from '../lib/modo'

const msgs: Record<string, string> = {
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'Já existe uma conta com este e-mail.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet.',
}

/* ---------- peças do desenho ---------- */

function Flor({ x, y, r, n = 6, petala, miolo, rot = 0 }: {
  x: number; y: number; r: number; n?: number; petala: string; miolo: string; rot?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      {Array.from({ length: n }, (_, i) => (
        <ellipse key={i} cx={0} cy={-r * 0.58} rx={r * 0.36} ry={r * 0.52}
          fill={petala} stroke="rgba(120,70,70,.18)" strokeWidth={0.8}
          transform={`rotate(${(i * 360) / n})`} />
      ))}
      <circle r={r * 0.26} fill={miolo} stroke="rgba(120,70,70,.2)" strokeWidth={0.8} />
      <circle cx={-r * 0.07} cy={-r * 0.07} r={r * 0.06} fill="rgba(255,255,255,.7)" />
    </g>
  )
}

function Folha({ x, y, rot, s = 1, cor = '#a9bfa0' }: { x: number; y: number; rot: number; s?: number; cor?: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
      <path d="M0 0 C 9 -10 9 -26 0 -38 C -9 -26 -9 -10 0 0Z" fill={cor} stroke="rgba(70,100,70,.35)" strokeWidth={0.8} />
      <line x1={0} y1={-2} x2={0} y2={-32} stroke="rgba(255,255,255,.55)" strokeWidth={0.8} />
    </g>
  )
}

function Galho({ x, y, rot, len }: { x: number; y: number; rot: number; len: number }) {
  const folhas = Array.from({ length: 6 }, (_, i) => i)
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`}>
      <path d={`M0 0 Q 10 ${-len / 2} 0 ${-len}`} fill="none" stroke="#8fa68a" strokeWidth={2} strokeLinecap="round" />
      {folhas.map(i => (
        <g key={i}>
          <ellipse cx={-9} cy={-10 - i * (len / 6.5)} rx={6} ry={10} fill="#b9cdb2" stroke="rgba(70,100,70,.3)" strokeWidth={0.7} transform={`rotate(-28 -9 ${-10 - i * (len / 6.5)})`} />
          <ellipse cx={9} cy={-16 - i * (len / 6.5)} rx={6} ry={10} fill="#a9c0a3" stroke="rgba(70,100,70,.3)" strokeWidth={0.7} transform={`rotate(28 9 ${-16 - i * (len / 6.5)})`} />
        </g>
      ))}
    </g>
  )
}

function Brilho({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <path transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 -8 Q1 -1 8 0 Q1 1 0 8 Q-1 1 -8 0 Q-1 -1 0 -8Z" fill="#c9a46a" opacity={0.9} />
  )
}

const FITA = 'M-48 -13 L48 -13 L44 -6.5 L48 0 L44 6.5 L48 13 L-48 13 L-44 6.5 L-48 0 L-44 -6.5Z'
const COMPRIMENTOS = [92, 92, 70, 92, 92, 60, 92, 80, 92, 50]

function Cena() {
  return (
    <svg viewBox="0 0 420 440" className="block h-auto w-full" role="img"
      aria-label="Uma mesa com Bíblia aberta, xícara de café e flores">
      <defs>
        <pattern id="fita1" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="12" height="12" fill="#f4c6cc" />
          <rect width="6" height="12" fill="#fbe4e6" />
        </pattern>
        <pattern id="fita2" width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill="#d9cdea" />
          <circle cx="6" cy="6" r="2" fill="#f3ecfa" />
        </pattern>
        <linearGradient id="pgL" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#fffaf0" /><stop offset="1" stopColor="#eadbc2" />
        </linearGradient>
        <linearGradient id="pgR" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#eadbc2" /><stop offset="1" stopColor="#fffaf0" />
        </linearGradient>
        <filter id="sombra" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="4" />
        </filter>
        <filter id="grao">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch" />
          <feColorMatrix values="0 0 0 0 0.45  0 0 0 0 0.32  0 0 0 0 0.25  0 0 0 0.6 -0.12" />
        </filter>
        <radialGradient id="vinheta" cx=".5" cy=".5" r=".75">
          <stop offset=".6" stopColor="#7a4a2a" stopOpacity="0" />
          <stop offset="1" stopColor="#7a4a2a" stopOpacity=".28" />
        </radialGradient>
      </defs>

      {/* folha de caderno */}
      <rect width="420" height="440" fill="#fdf5ea" />
      {Array.from({ length: 19 }, (_, i) => (
        <line key={i} x1={0} x2={420} y1={40 + i * 22} y2={40 + i * 22} stroke="#ead7cf" strokeWidth={1} />
      ))}
      <line x1={52} x2={52} y1={0} y2={440} stroke="#f2b5ba" strokeWidth={1.2} />
      {[70, 220, 370].map(y => <circle key={y} cx={22} cy={y} r={7} fill="#eadfd0" stroke="#d9c9b5" />)}

      {/* flores de baixo (ficam atrás da Bíblia) */}
      <Galho x={30} y={436} rot={22} len={80} />
      <Galho x={384} y={436} rot={-26} len={86} />
      <Folha x={96} y={440} rot={50} s={1.2} />
      <Folha x={60} y={420} rot={-20} s={1.1} />
      <Folha x={320} y={440} rot={-40} s={1.2} />
      <Folha x={350} y={425} rot={25} s={1} />

      {/* Bíblia aberta */}
      <g transform="translate(205 268) rotate(-4)">
        <rect x={-130} y={-66} width={272} height={160} rx={10} fill="rgba(90,50,40,.35)" filter="url(#sombra)" />
        <rect x={-136} y={-76} width={272} height={160} rx={9} fill="#c4868f" />
        <rect x={-132} y={-72} width={264} height={152} rx={7} fill="none" stroke="#e3c58f" strokeWidth={1.2} />
        <path d="M0 -67 C -30 -79 -80 -79 -125 -65 L -125 75 C -80 61 -30 61 0 73 Z" fill="#efe0c9" />
        <path d="M0 -67 C 30 -79 80 -79 125 -65 L 125 75 C 80 61 30 61 0 73 Z" fill="#efe0c9" />
        <path d="M0 -70 C -30 -82 -80 -82 -125 -68 L -125 72 C -80 58 -30 58 0 70 Z" fill="url(#pgL)" stroke="#d9c3a8" strokeWidth={1} />
        <path d="M0 -70 C 30 -82 80 -82 125 -68 L 125 72 C 80 58 30 58 0 70 Z" fill="url(#pgR)" stroke="#d9c3a8" strokeWidth={1} />
        <line x1={0} y1={-70} x2={0} y2={70} stroke="#cdb594" strokeWidth={1.2} />
        <text x={-106} y={-44} className="mao" fontSize={17} fill="#b98a5e">Salmos 23</text>
        {COMPRIMENTOS.map((c, i) => (
          <line key={`l${i}`} x1={-108} x2={-108 + c - 6 * 0} y1={-30 + i * 11.5} y2={-30 + i * 11.5}
            stroke="#c9b59b" strokeWidth={2.2} strokeLinecap="round" opacity={0.85}
            transform={`translate(0 0)`} />
        ))}
        {COMPRIMENTOS.map((c, i) => (
          <line key={`r${i}`} x1={16} x2={16 + c} y1={-52 + i * 11.5 + 11.5} y2={-52 + i * 11.5 + 11.5}
            stroke="#c9b59b" strokeWidth={2.2} strokeLinecap="round" opacity={0.85} />
        ))}
        <rect x={14} y={-5} width={84} height={9} rx={2} fill="#f7d77a" opacity={0.6} />
        <rect x={14} y={30} width={60} height={9} rx={2} fill="#f4b6c2" opacity={0.6} />
        <path transform="translate(96 54)" d="M0 6 C -14 -4 -8 -16 0 -8 C 8 -16 14 -4 0 6Z" fill="#e58f9d" />
        <path d="M-3 68 L-3 112 L0 105 L3 112 L3 68Z" fill="#d9818e" stroke="rgba(120,50,60,.3)" strokeWidth={0.8} />
      </g>

      {/* florzinhas pousadas na Bíblia */}
      <Folha x={300} y={338} rot={70} s={0.8} />
      <Folha x={284} y={345} rot={20} s={0.7} />
      <Flor x={296} y={330} r={15} n={6} petala="#f9d3b4" miolo="#e8a24f" />

      {/* buquê de cima à esquerda */}
      <Folha x={60} y={160} rot={-30} s={1.3} />
      <Folha x={112} y={150} rot={40} s={1.1} />
      <Folha x={38} y={98} rot={-72} s={1.2} />
      <Folha x={132} y={112} rot={72} s={1} />
      <Folha x={96} y={62} rot={8} s={1} />
      <Flor x={80} y={108} r={34} n={7} petala="#f2b3bf" miolo="#f7dd8f" rot={10} />
      <Flor x={130} y={74} r={22} n={6} petala="#f9d3b4" miolo="#f0b36b" />
      <Flor x={46} y={150} r={19} n={5} petala="#d8c6ee" miolo="#f3e6a6" rot={20} />
      <circle cx={30} cy={108} r={5} fill="#f7c7cf" />
      <circle cx={118} cy={132} r={4} fill="#fff" opacity={0.9} />
      <circle cx={104} cy={140} r={3} fill="#fff" opacity={0.9} />

      {/* flores de baixo (na frente) */}
      <Flor x={75} y={392} r={30} n={8} petala="#f6c0c8" miolo="#f4d37a" rot={8} />
      <Flor x={120} y={412} r={20} n={6} petala="#d8c6ee" miolo="#f3e6a6" />
      <Flor x={40} y={352} r={16} n={5} petala="#f9d3b4" miolo="#e8a24f" />
      <Flor x={335} y={398} r={26} n={6} petala="#f9d3b4" miolo="#e8a24f" rot={15} />
      <Flor x={380} y={360} r={17} n={5} petala="#f2b3bf" miolo="#f7dd8f" />
      <Flor x={288} y={422} r={14} n={5} petala="#d8c6ee" miolo="#f3e6a6" />

      {/* xícara de café vista de cima */}
      <g transform="translate(332 104)">
        <circle cx={5} cy={7} r={50} fill="rgba(90,50,40,.35)" filter="url(#sombra)" />
        <circle r={50} fill="#fffdf9" stroke="#e1d0bd" strokeWidth={1.2} />
        <circle r={39} fill="none" stroke="#eadccb" strokeWidth={1} />
        <path d="M28 -10 C 56 -14 56 22 26 18" fill="none" stroke="#dcc9b4" strokeWidth={8} strokeLinecap="round" />
        <path d="M28 -10 C 56 -14 56 22 26 18" fill="none" stroke="#fffaf3" strokeWidth={4} strokeLinecap="round" />
        <circle r={33} fill="#fffaf3" stroke="#dcc9b4" strokeWidth={1.2} />
        <circle r={27} fill="#c79a79" stroke="#e9d9c6" strokeWidth={3} />
        <path d="M0 11 C -15 -2 -10 -15 0 -6 C 10 -15 15 -2 0 11Z" fill="#f3e3cf" />
        <path d="M-17 -12 A 20 20 0 0 1 -6 -21" fill="none" stroke="rgba(255,255,255,.55)" strokeWidth={2.5} strokeLinecap="round" />
      </g>

      {/* etiqueta */}
      <g transform="translate(212 64) rotate(5)">
        <path d="M-68 -17 L 30 -17 L 52 0 L 30 17 L -68 17 Z" fill="#f7e7d3" stroke="#d9bf9c" strokeWidth={1} />
        <circle cx={36} cy={0} r={4} fill="#fdf5ea" stroke="#d9bf9c" />
        <path d="M36 0 C 50 -16 46 -28 30 -32" fill="none" stroke="#c79a79" strokeWidth={1.2} />
        <text x={-60} y={6} className="mao" fontSize={19} fill="#a8645f">Para a Sabrina</text>
      </g>

      {/* fitas washi */}
      <g transform="translate(34 30) rotate(-38)">
        <path d={FITA} fill="url(#fita1)" opacity={0.92} stroke="rgba(180,110,120,.25)" />
      </g>
      <g transform="translate(392 420) rotate(-38)">
        <path d={FITA} fill="url(#fita2)" opacity={0.92} stroke="rgba(130,110,170,.25)" />
      </g>

      {/* brilhos */}
      <Brilho x={178} y={150} s={1.1} />
      <Brilho x={394} y={200} s={0.9} />
      <Brilho x={30} y={250} s={0.8} />
      <Brilho x={250} y={414} s={0.9} />

      {/* efeito de papel antigo */}
      <rect width="420" height="440" fill="#c9955f" opacity={0.1} style={{ mixBlendMode: 'multiply' }} />
      <rect width="420" height="440" filter="url(#grao)" opacity={0.35} />
      <rect width="420" height="440" fill="url(#vinheta)" />
    </svg>
  )
}

/* ---------- fita adesiva em CSS ---------- */

function Fita({ className = '', cor = 'rosa' }: { className?: string; cor?: 'rosa' | 'lavanda' | 'verde' }) {
  const fundos = {
    rosa: 'repeating-linear-gradient(45deg, rgba(244,198,204,.9) 0 7px, rgba(251,228,230,.9) 7px 14px)',
    lavanda: 'repeating-linear-gradient(45deg, rgba(217,205,234,.9) 0 7px, rgba(243,236,250,.9) 7px 14px)',
    verde: 'repeating-linear-gradient(45deg, rgba(190,213,186,.9) 0 7px, rgba(232,243,228,.9) 7px 14px)',
  }
  return (
    <span aria-hidden className={`absolute block h-6 w-24 shadow-sm ${className}`}
      style={{ background: fundos[cor], clipPath: 'polygon(0 0,100% 0,97% 25%,100% 50%,97% 75%,100% 100%,0 100%,3% 75%,0 50%,3% 25%)' }} />
  )
}

function Titulo() {
  return (
    <div className="text-center">
      <Ramo className="mx-auto w-28 text-ouro" />
      <h1 className="mt-3 font-display text-5xl text-blush-600">365 Dias com Deus</h1>
    </div>
  )
}

/* ---------- tela ---------- */

export default function Login() {
  const { entrar, cadastrar, recuperar } = useAuth()
  useEffect(() => forcarClaro(), [])
  const [modo, setModo] = useState<'entrar' | 'cadastrar' | 'recuperar'>('entrar')
  const [nome, setNome] = useState('')
  const [email, setEmail] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState('')
  const [info, setInfo] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar(e: FormEvent) {
    e.preventDefault()
    setErro(''); setInfo('')
    if (modo === 'cadastrar' && nome.trim().length < 2) return setErro('Digite seu nome.')
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErro('Digite um e-mail válido.')
    if (modo !== 'recuperar' && senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.')
    setEnviando(true)
    try {
      if (modo === 'entrar') await entrar(email, senha)
      else if (modo === 'cadastrar') await cadastrar(nome.trim(), email, senha)
      else { await recuperar(email); setInfo('Enviamos um link para o seu e-mail. Confira também o spam.') }
    } catch (err: any) {
      setErro(msgs[err.code] ?? 'Algo deu errado. Tente novamente.')
    } finally { setEnviando(false) }
  }

  return (
    <div className="flex min-h-screen items-center justify-center overflow-hidden px-5 py-10"
      style={{
        background:
          'radial-gradient(circle at 15% 10%, #fbe1e3 0, transparent 45%), radial-gradient(circle at 90% 95%, #ece0f3 0, transparent 42%), radial-gradient(circle at 80% 5%, #fdecd8 0, transparent 35%), #fbf3ea',
      }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Caveat:wght@500;600&display=swap');
        .mao { font-family: 'Caveat', 'Segoe Script', 'Bradley Hand', cursive; }
      `}</style>

      <div className="fade-in mx-auto grid w-full max-w-5xl items-center gap-8 lg:grid-cols-2 lg:gap-14">
        {/* título (só no celular, acima de tudo) */}
        <div className="lg:hidden"><Titulo /></div>

        {/* cena + frase */}
        <div className="space-y-7">
          <div className="relative mx-auto w-full max-w-[19rem] -rotate-2 bg-white p-3 pb-12 shadow-[0_14px_34px_rgba(120,80,70,.28)] lg:max-w-md">
            <Fita className="-top-3 left-1/2 -translate-x-1/2 rotate-[-4deg]" cor="verde" />
            <Cena />
            <p className="mao absolute inset-x-0 bottom-2 text-center text-2xl text-[#a8645f]">Salmos 119:105</p>
          </div>

          <div className="relative mx-auto max-w-sm rotate-1 border border-ouro/30 bg-[#fffdf7] px-7 py-7 text-center shadow-[0_10px_26px_rgba(120,80,70,.18)]"
            style={{ backgroundImage: 'repeating-linear-gradient(transparent 0 31px, rgba(201,160,140,.18) 31px 32px)' }}>
            <Fita className="-top-3 left-8 -rotate-6" cor="rosa" />
            <Fita className="-bottom-3 right-8 rotate-3" cor="lavanda" />
            <p className="font-display text-2xl italic leading-snug text-blush-600">
              Uma jornada diária pela Palavra.
            </p>
            <Ramo className="mx-auto my-3 w-16 text-ouro" />
            <p className="mao text-3xl leading-tight text-tinta/85">
              <span style={{ background: 'linear-gradient(transparent 58%, rgba(250,214,150,.65) 58%)', padding: '0 4px' }}>
                Um coração cada vez mais perto de Deus.
              </span>
            </p>
          </div>
        </div>

        {/* formulário */}
        <div>
          <div className="mb-8 hidden lg:block"><Titulo /></div>

          <form onSubmit={enviar} className="card relative space-y-4 border border-blush-100/70" noValidate>
            <Fita className="-top-3 left-1/2 -translate-x-1/2 rotate-2" cor="rosa" />
            <h2 className="mao pt-2 text-center text-4xl text-blush-600">
              {modo === 'entrar' ? 'Entrar na minha conta' : modo === 'cadastrar' ? 'Criar minha conta' : 'Recuperar senha'}
            </h2>
            {modo === 'cadastrar' && (
              <input className="campo" placeholder="Seu nome" value={nome} onChange={e => setNome(e.target.value)} autoComplete="name" />
            )}
            <input className="campo" type="email" placeholder="E-mail" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" />
            {modo !== 'recuperar' && (
              <input className="campo" type="password" placeholder="Senha" value={senha} onChange={e => setSenha(e.target.value)}
                autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} />
            )}
            {erro && <p className="text-sm text-red-500">{erro}</p>}
            {info && <p className="text-sm text-green-700">{info}</p>}
            <button className="btn w-full" disabled={enviando}>
              {enviando ? 'Aguarde…' : modo === 'entrar' ? 'Entrar' : modo === 'cadastrar' ? 'Criar conta' : 'Enviar link'}
            </button>
            <div className="flex justify-between text-sm text-blush-600">
              {modo === 'entrar' ? (
                <>
                  <button type="button" onClick={() => setModo('cadastrar')}>Criar conta</button>
                  <button type="button" onClick={() => setModo('recuperar')}>Esqueci a senha</button>
                </>
              ) : (
                <button type="button" onClick={() => setModo('entrar')}>← Voltar</button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}