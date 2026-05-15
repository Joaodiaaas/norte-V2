import { useState } from 'react'

const STEPS = [
  {
    id: 'nome',
    label: 'Como posso te chamar? 👋',
    sub: 'Pode ser seu nome ou apelido.',
    type: 'text',
    placeholder: 'Digite seu nome...',
  },
  {
    id: 'serie',
    label: 'Qual ano você está?',
    sub: '',
    type: 'cards',
    options: [
      { value: '1º ano',   emoji: '1️⃣', desc: 'Primeiro ano do EM' },
      { value: '2º ano',   emoji: '2️⃣', desc: 'Segundo ano do EM' },
      { value: '3º ano',   emoji: '3️⃣', desc: 'Terceiro ano do EM' },
      { value: 'Cursinho', emoji: '🎯', desc: 'Pré-vestibular' },
    ],
  },
  {
    id: 'foco',
    label: 'Qual é o seu foco?',
    sub: 'Vou montar seu plano e estratégia com base nisso.',
    type: 'foco',
    options: [
      { value: 'Escola',       emoji: '🏫', desc: 'Focar no conteúdo escolar' },
      { value: 'UFMG Seriado', emoji: '🏛️', desc: '3 anos de avaliação contínua' },
      { value: 'ENEM',         emoji: '📝', desc: 'Prova nacional — novembro' },
      { value: 'Fuvest',       emoji: '⚖️', desc: 'USP — 2 fases, conteúdo profundo' },
      { value: 'Unicamp',      emoji: '🔬', desc: 'Foco em interpretação crítica' },
      { value: 'ITA/IME',      emoji: '🚀', desc: 'Militares — exatas de alto nível' },
    ],
  },
  {
    id: 'dificuldade',
    label: 'Quais matérias você tem mais dificuldade?',
    sub: 'Selecione quantas quiser.',
    type: 'multi',
    options: ['Matemática','Física','Química','Biologia','Português','História','Geografia','Filosofia','Sociologia','Inglês'],
  },
  {
    id: 'rotina',
    label: 'Como é sua rotina de estudos hoje?',
    sub: 'Sem julgamento — só pra calibrar seu plano.',
    type: 'cards',
    options: [
      { value: 'Estudo todo dia',      emoji: '🔥', desc: 'Já tenho hábito de estudar' },
      { value: 'Só antes de prova',    emoji: '⚡', desc: 'Viro a noite antes das provas' },
      { value: 'Tô perdido',           emoji: '🌀', desc: 'Não sei por onde começar' },
      { value: 'Quase não estudo',     emoji: '😴', desc: 'Preciso criar o hábito do zero' },
    ],
  },
  {
    id: 'horas',
    label: 'Quantas horas por dia você consegue estudar?',
    sub: 'Fora do horário escolar.',
    type: 'cards',
    options: [
      { value: '1 hora',   emoji: '⏱️', desc: 'Agenda bem cheia' },
      { value: '2 horas',  emoji: '⏰', desc: 'Equilibrado' },
      { value: '3 horas',  emoji: '🕐', desc: 'Dedicação séria' },
      { value: '4+ horas', emoji: '🔋', desc: 'Full intensivo' },
    ],
  },
  {
    id: 'sentimento',
    label: 'Como você se sente sobre os estudos?',
    sub: 'Isso ajuda o NORTE a te apoiar melhor.',
    type: 'cards',
    options: [
      { value: 'Tranquilo',          emoji: '😌', desc: 'Estou no controle' },
      { value: 'Um pouco perdido',   emoji: '😕', desc: 'Poderia organizar melhor' },
      { value: 'Atrasado',           emoji: '😰', desc: 'Tenho bastante a recuperar' },
      { value: 'Muito ansioso',      emoji: '😱', desc: 'A pressão tá pesada' },
    ],
  },
]

export default function OnboardingScreen({ email, onDone }) {
  const [step, setStep] = useState(0)
  const [respostas, setRespostas] = useState({})
  const [textVal, setTextVal] = useState('')
  const [multi, setMulti] = useState([])
  const [animDir, setAnimDir] = useState('right')

  const cur = STEPS[step]

  const getValue = () => {
    if (cur.type === 'text') return textVal.trim()
    if (cur.type === 'multi') return multi.join(', ')
    return respostas[cur.id] || ''
  }

  const canAdvance = () => {
    if (cur.type === 'text') return textVal.trim().length >= 2
    if (cur.type === 'multi') return multi.length > 0
    return !!respostas[cur.id]
  }

  const advance = () => {
    if (!canAdvance()) return
    const val = getValue()
    const updated = { ...respostas, [cur.id]: val }
    setRespostas(updated)

    if (step < STEPS.length - 1) {
      setAnimDir('right')
      setStep(s => s + 1)
      setTextVal('')
    } else {
      onDone(updated)
    }
  }

  const back = () => {
    if (step === 0) return
    setAnimDir('left')
    setStep(s => s - 1)
    setMulti([])
  }

  const selectCard = (val) => {
    setRespostas(prev => ({ ...prev, [cur.id]: val }))
  }

  const toggleMulti = (val) => {
    setMulti(prev => prev.includes(val) ? prev.filter(x => x !== val) : [...prev, val])
  }

  const progress = ((step + 1) / STEPS.length) * 100

  return (
    <div className="flex-1 flex flex-col bg-n-bg overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-6 pb-4 shrink-0">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-n-cyan/10 border border-n-cyan/30 flex items-center justify-center">
              <span className="text-sm font-black text-n-cyan font-mono">N</span>
            </div>
            <span className="text-n-subtle text-xs font-medium">Diagnóstico</span>
          </div>
          <span className="text-n-muted text-xs">{step + 1} / {STEPS.length}</span>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-n-border rounded-full overflow-hidden">
          <div
            className="h-full bg-n-green rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-5 pb-4">
        <div key={step} className="animate-slide-up">
          <h2 className="text-xl font-bold text-white mt-2 mb-1 leading-snug">{cur.label}</h2>
          {cur.sub && <p className="text-n-subtle text-sm mb-5">{cur.sub}</p>}

          {/* Text input */}
          {cur.type === 'text' && (
            <input
              autoFocus
              value={textVal}
              onChange={e => setTextVal(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && advance()}
              placeholder={cur.placeholder}
              className="w-full bg-n-surface border border-n-border rounded-xl px-4 py-3.5 text-n-text text-base outline-none focus:border-n-cyan transition-colors mt-2"
            />
          )}

          {/* Single-select cards (series, rotina, horas, sentimento) */}
          {cur.type === 'cards' && (
            <div className="grid grid-cols-2 gap-3 mt-2">
              {cur.options.map(opt => {
                const sel = respostas[cur.id] === opt.value
                return (
                  <button
                    key={opt.value}
                    onClick={() => selectCard(opt.value)}
                    className={`card text-left transition-all duration-150 active:scale-95 ${
                      sel
                        ? 'border-n-green bg-n-green/10 text-n-text'
                        : 'hover:border-n-muted'
                    }`}
                  >
                    <div className="text-2xl mb-1">{opt.emoji}</div>
                    <div className="font-semibold text-sm text-n-text">{opt.value}</div>
                    <div className="text-n-subtle text-xs mt-0.5 leading-tight">{opt.desc}</div>
                  </button>
                )
              })}
            </div>
          )}

          {/* Foco cards — full width with more detail */}
          {cur.type === 'foco' && (
            <div className="space-y-2 mt-2">
              {cur.options.map(opt => {
                const sel = respostas[cur.id] === opt.value
                return (
                  <button
                    key={opt.value}
                    onClick={() => selectCard(opt.value)}
                    className={`w-full card flex items-center gap-4 text-left transition-all duration-150 active:scale-[0.98] ${
                      sel
                        ? 'border-n-cyan bg-n-cyan/10'
                        : 'hover:border-n-muted'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{opt.emoji}</span>
                    <div>
                      <div className={`font-bold text-sm ${sel ? 'text-n-cyan' : 'text-n-text'}`}>{opt.value}</div>
                      <div className="text-n-subtle text-xs mt-0.5">{opt.desc}</div>
                    </div>
                    {sel && <div className="ml-auto text-n-cyan text-lg">✓</div>}
                  </button>
                )
              })}
            </div>
          )}

          {/* Multi select — chips */}
          {cur.type === 'multi' && (
            <div className="flex flex-wrap gap-2 mt-2">
              {cur.options.map(opt => (
                <button
                  key={opt}
                  onClick={() => toggleMulti(opt)}
                  className={`opt-chip ${multi.includes(opt) ? 'selected' : ''}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 pb-6 pt-3 space-y-2 shrink-0 border-t border-n-border/50">
        {cur.type === 'multi' && multi.length > 0 && (
          <p className="text-n-subtle text-xs text-center">{multi.length} matéria{multi.length !== 1 ? 's' : ''} selecionada{multi.length !== 1 ? 's' : ''}</p>
        )}
        <button
          onClick={advance}
          disabled={!canAdvance()}
          className={`btn-primary ${!canAdvance() ? 'opacity-40 cursor-not-allowed' : ''}`}
        >
          {step === STEPS.length - 1 ? '🧭 Gerar meu plano' : 'Avançar →'}
        </button>
        {step > 0 && (
          <button onClick={back} className="w-full text-center text-n-subtle text-sm hover:text-n-text transition-colors py-1">
            ← Voltar
          </button>
        )}
      </div>
    </div>
  )
}
