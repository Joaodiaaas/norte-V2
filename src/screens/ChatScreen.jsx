import { useState, useEffect, useRef } from 'react'
import { getPlano } from '../data/planos'

const CK2R = {
  keep:   'Show! Mantendo o plano. Bora! 💪',
  time:   'Melhor 30min todo dia do que 3h uma vez por semana.',
  tired:  'Nos dias pesados, 20min de flashcards já conta.',
  motiv:  'Motivação vai e volta — o hábito segura. Tenta 10min amanhã.',
  lost:   'Amanhã: só 1 matéria, 30min. Depois a gente aumenta.',
  adjust: 'Vou redistribuir os blocos pra encaixar melhor.',
  gen:    'Vou adaptar o plano. Qualquer progresso conta.',
}

function classifyCk1(t) {
  const l = t.toLowerCase()
  if (l.includes('sim') || l.includes('tudo') || l.includes('consegui')) return 'pos'
  if (l.includes('quase')) return 'alm'
  return 'neg'
}

function classifyCk2(t) {
  const l = t.toLowerCase()
  if (l.includes('manter') || l.includes('mesmo')) return 'keep'
  if (l.includes('tempo') || l.includes('horário')) return 'time'
  if (l.includes('cansa') || l.includes('energia')) return 'tired'
  if (l.includes('motiv') || l.includes('vontade')) return 'motiv'
  if (l.includes('começ') || l.includes('perdid')) return 'lost'
  if (l.includes('ajust') || l.includes('mudar')) return 'adjust'
  return 'gen'
}

function postPlanReply(text, nome) {
  const l = text.toLowerCase()
  if (l.includes('obrigad') || l.includes('valeu') || l.includes('top') || l.includes('bom') || l.includes('legal'))
    return `Por nada, ${nome}! Quando quiser atualizar como foi sua semana, faz o check-in 👇`
  if (l.includes('mudar') || l.includes('trocar') || l.includes('alterar') || l.includes('ajust'))
    return `${nome}, faz um check-in e me conta o que precisa mudar — vou adaptar pra você!`
  if (l.includes('plano') || l.includes('ver') || l.includes('cade') || l.includes('sumiu'))
    return `${nome}, clica em "← Plano" lá em cima pra ver seu plano completo + estratégia do seu vestibular!`
  if (l.includes('oi') || l.includes('ola') || l.includes('eai') || l.includes('fala'))
    return `Fala, ${nome}! Tudo certo? Quando quiser atualizar seu progresso, é só fazer o check-in 👇`
  if (l.includes('ansiou') || l.includes('medo') || l.includes('estres'))
    return `${nome}, ansiedade faz parte — mas o que controla ela é a constância. Um dia de cada vez. 🧭`
  if (l.includes('cansa') || l.includes('desanim'))
    return `${nome}, descanso é parte do treino. Tem dias assim. Amanhã você retoma — não precisa compensar.`
  return `${nome}, agora é hora de executar! Quando quiser atualizar seu progresso, clica no check-in ali embaixo 👇`
}

function TypingIndicator() {
  return (
    <div className="msg-norte flex gap-2 items-end animate-fade-in">
      <div className="w-7 h-7 rounded-full bg-n-cyan/10 border border-n-cyan/30 flex items-center justify-center shrink-0">
        <span className="text-xs font-black text-n-cyan font-mono">N</span>
      </div>
      <div className="bubble flex gap-1 items-center px-4 py-3">
        <span className="typing-dot" />
        <span className="typing-dot" />
        <span className="typing-dot" />
      </div>
    </div>
  )
}

function Message({ msg }) {
  if (msg.from === 'norte') {
    return (
      <div className="msg-norte flex gap-2 items-end animate-slide-up">
        <div className="w-7 h-7 rounded-full bg-n-cyan/10 border border-n-cyan/30 flex items-center justify-center shrink-0">
          <span className="text-xs font-black text-n-cyan font-mono">N</span>
        </div>
        <div className="bubble">{msg.text}</div>
      </div>
    )
  }
  return (
    <div className="msg-aluno flex justify-end animate-slide-up">
      <div className="bubble">{msg.text}</div>
    </div>
  )
}

export default function ChatScreen({
  respostas, messages, checkinCount, checkinPhase,
  onUpdate, onBackToPlan, onAdminAttempt, onLogout, email, showToast,
}) {
  const [msgs, setMsgs]         = useState(messages)
  const [ckPhase, setCkPhase]   = useState(checkinPhase)
  const [ckCount, setCkCount]   = useState(checkinCount)
  const [typing, setTyping]     = useState(false)
  const [input, setInput]       = useState('')
  const [showMenu, setShowMenu] = useState(false)
  const [showAdmin, setShowAdmin] = useState(false)
  const [adminPin, setAdminPin] = useState('')
  const bottomRef = useRef(null)
  const tmRef     = useRef(null)
  const nome      = respostas?.nome || 'você'

  useEffect(() => {
    if (msgs.length === 0) {
      // First visit to chat — welcome
      tmRef.current = setTimeout(() => {
        const plano = getPlano(respostas?.foco, respostas?.horas)
        const nMsgs = [
          { from: 'norte', text: `Fala, ${nome}! 🧭 Seu plano tá pronto.` },
          { from: 'norte', text: plano ? `Você tá no modo "${plano.t}". Bora!` : 'Seu plano foi gerado!' },
          { from: 'norte', text: 'Não precisa ser perfeito, só precisa continuar.' },
        ]
        setMsgs(nMsgs)
        sync(nMsgs, ckPhase, ckCount)
      }, 800)
    }
    return () => clearTimeout(tmRef.current)
  }, [])

  // Auto-start checkin if requested
  useEffect(() => {
    if (checkinPhase === 1 && msgs.length > 0 && !typing) {
      startCheckin()
    }
  }, [checkinPhase, msgs.length])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [msgs, typing])

  function sync(m, ckP, ckC) {
    onUpdate({ messages: m, checkinPhase: ckP, checkinCount: ckC })
  }

  function norteReply(texts, delay = 800, newPhase, newCount) {
    setTyping(true)
    clearTimeout(tmRef.current)
    tmRef.current = setTimeout(() => {
      setMsgs(prev => {
        const updated = [...prev, ...texts.map(t => ({ from: 'norte', text: t }))]
        const phase = newPhase ?? ckPhase
        const count = newCount ?? ckCount
        setCkPhase(phase)
        if (newCount !== undefined) setCkCount(newCount)
        sync(updated, phase, count)
        return updated
      })
      setTyping(false)
    }, delay)
  }

  function send(text) {
    if (!text.trim()) return
    const userMsg = { from: 'aluno', text: text.trim() }
    const updated = [...msgs, userMsg]
    setMsgs(updated)
    setInput('')

    if (ckPhase === 1) {
      const r = classifyCk1(text)
      if (r === 'pos') {
        norteReply([`Demais, ${nome}! 🔥 Esse ritmo faz diferença.`, 'Quer manter ou ajustar?'], 800, 2)
      } else if (r === 'alm') {
        norteReply([`Muito bom, ${nome}! Quase tudo já é progresso. O que faltou?`], 800, 2)
      } else {
        norteReply(['Tranquilo. Me conta: o que mais atrapalhou?'], 800, 2)
      }
      return
    }

    if (ckPhase === 2) {
      const t = classifyCk2(text)
      const newCount = ckCount + 1
      norteReply([CK2R[t], 'Não precisa ser perfeito, só precisa continuar. 🧭'], 1000, 3, newCount)
      return
    }

    // Post-plan free chat
    norteReply([postPlanReply(text, nome)], 700)
  }

  function startCheckin() {
    if (ckPhase > 0 && ckPhase < 3) return // already in progress
    const msg = { from: 'norte', text: `E aí, ${nome}! Check-in #${ckCount + 1} ⏰ Conseguiu seguir o plano essa semana?` }
    setMsgs(prev => {
      const updated = [...prev, msg]
      setCkPhase(1)
      sync(updated, 1, ckCount)
      return updated
    })
  }

  function resetCheckin() {
    const msg = { from: 'norte', text: `Bora pra mais uma semana, ${nome}! 🚀` }
    setMsgs(prev => {
      const updated = [...prev, msg]
      setCkPhase(0)
      sync(updated, 0, ckCount)
      return updated
    })
  }

  function tryAdmin() {
    if (onAdminAttempt(adminPin)) {
      setShowAdmin(false); setShowMenu(false); setAdminPin('')
    } else {
      showToast('PIN incorreto')
      setAdminPin('')
    }
  }

  // Quick option buttons per phase
  const ck1Opts = ['Sim, segui tudo!', 'Quase tudo', 'Não consegui']
  const ck2Opts = ['Manter o plano', 'Falta de tempo', 'Cansaço', 'Perdi a motivação']

  return (
    <div className="flex-1 flex flex-col bg-n-bg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-n-border shrink-0 relative">
        <div className="flex items-center gap-3">
          <button onClick={onBackToPlan} className="text-n-subtle hover:text-n-cyan text-sm transition-colors mr-1">← Plano</button>
          <div className="w-9 h-9 rounded-xl bg-n-cyan/10 border border-n-cyan/30 flex items-center justify-center">
            <span className="text-sm font-black text-n-cyan font-mono">N</span>
          </div>
          <div>
            <div className="font-bold text-sm text-n-text">NORTE</div>
            <div className="text-n-green text-xs">online agora</div>
          </div>
        </div>
        <button
          onClick={() => setShowMenu(m => !m)}
          className="w-8 h-8 flex items-center justify-center text-n-subtle hover:text-n-text rounded-lg hover:bg-n-surface transition-all text-lg"
        >
          ⋮
        </button>

        {showMenu && (
          <div className="absolute top-14 right-4 z-40 bg-n-card border border-n-border rounded-2xl shadow-2xl w-56 overflow-hidden animate-fade-in">
            <div className="px-4 py-3 border-b border-n-border">
              <div className="text-n-subtle text-xs">Logado como</div>
              <div className="text-n-text text-sm font-medium truncate">{email}</div>
            </div>
            {ckCount > 0 && (
              <div className="px-4 py-3 border-b border-n-border">
                <div className="text-n-subtle text-xs">Check-ins realizados</div>
                <div className="text-n-gold font-bold text-lg">{ckCount}</div>
              </div>
            )}
            <button
              onClick={() => { setShowAdmin(true); setShowMenu(false) }}
              className="w-full px-4 py-3 text-left text-n-gold text-sm hover:bg-n-surface transition-colors flex items-center gap-2"
            >
              🔒 Painel Admin
            </button>
            <button
              onClick={() => { setShowMenu(false); onLogout() }}
              className="w-full px-4 py-3 text-left text-n-red text-sm hover:bg-n-surface transition-colors"
            >
              Sair da conta
            </button>
          </div>
        )}
        {showMenu && <div className="fixed inset-0 z-30" onClick={() => setShowMenu(false)} />}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3">
        {msgs.map((m, i) => <Message key={i} msg={m} />)}
        {typing && <TypingIndicator />}
        <div ref={bottomRef} />
      </div>

      {/* Quick options */}
      <div className="px-4 pb-2 space-y-2 shrink-0">
        {!typing && ckPhase === 0 && (
          <button
            onClick={startCheckin}
            className="w-full py-2.5 rounded-xl bg-n-green/10 border border-n-green/30 text-n-green text-sm font-semibold hover:bg-n-green/20 transition-all active:scale-[0.98]"
          >
            ⏰ Check-in{ckCount > 0 ? ` #${ckCount + 1}` : ''}
          </button>
        )}

        {!typing && ckPhase === 1 && (
          <div className="flex flex-wrap gap-2">
            {ck1Opts.map(o => (
              <button key={o} onClick={() => send(o)} className="opt-chip">{o}</button>
            ))}
          </div>
        )}

        {!typing && ckPhase === 2 && (
          <div className="flex flex-wrap gap-2">
            {ck2Opts.map(o => (
              <button key={o} onClick={() => send(o)} className="opt-chip">{o}</button>
            ))}
          </div>
        )}

        {!typing && ckPhase === 3 && (
          <div className="card border-n-green/30 bg-n-green/5 flex items-center justify-between">
            <span className="text-n-green text-sm">✅ Check-in #{ckCount} concluído!</span>
            <button onClick={resetCheckin} className="text-n-subtle text-xs hover:text-n-text">Próxima semana →</button>
          </div>
        )}

        {/* Input */}
        {!typing && (
          <div className="flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), send(input))}
              placeholder="Digite sua mensagem..."
              className="flex-1 bg-n-surface border border-n-border rounded-xl px-4 py-3 text-n-text text-sm outline-none focus:border-n-cyan transition-colors"
            />
            <button
              onClick={() => send(input)}
              disabled={!input.trim()}
              className={`w-11 h-11 rounded-xl flex items-center justify-center transition-all ${
                input.trim()
                  ? 'bg-n-green text-n-bg hover:bg-emerald-400 active:scale-95'
                  : 'bg-n-surface border border-n-border text-n-muted'
              }`}
            >
              ↑
            </button>
          </div>
        )}
      </div>

      {/* Admin modal */}
      {showAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowAdmin(false)}>
          <div className="bg-n-card border border-n-border rounded-2xl p-6 w-72 mx-4 animate-slide-up" onClick={e => e.stopPropagation()}>
            <h3 className="font-bold text-n-text text-base mb-4 text-center">🔒 Acesso Admin</h3>
            <input
              autoFocus
              type="password"
              value={adminPin}
              onChange={e => setAdminPin(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && tryAdmin()}
              placeholder="PIN"
              className="w-full bg-n-surface border border-n-border rounded-xl px-4 py-3 text-n-text text-sm outline-none focus:border-n-cyan transition-colors mb-3 text-center tracking-widest"
            />
            <button onClick={tryAdmin} className="btn-primary">Entrar</button>
          </div>
        </div>
      )}
    </div>
  )
}
