import { useState } from 'react'
import { getPlano } from '../data/planos'
import { ESTRATEGIAS } from '../data/estrategias'

const DAY_COLORS = {
  Dom: 'text-n-gold border-n-gold/20 bg-n-gold/5',
  Sáb: 'text-n-blue border-n-blue/20 bg-n-blue/5',
}

function PlanTab({ respostas }) {
  const plano = getPlano(respostas.foco, respostas.horas)
  if (!plano) return <p className="text-n-subtle text-sm p-4">Plano não encontrado.</p>

  const copyPlan = () => {
    const txt = [
      `📋 MEU PLANO DE ESTUDOS — NORTE`,
      `📌 ${plano.t}`,
      `💡 ${plano.f}`,
      '',
      ...plano.s.map(d => `${d.d}:\n${d.b.map(b => `  • ${b}`).join('\n')}`),
      '',
      '💡 DICAS:',
      ...plano.di.map(d => `• ${d}`),
      '',
      `🔄 REVISÃO: ${plano.re}`,
    ].join('\n')
    navigator.clipboard.writeText(txt).catch(() => {})
  }

  return (
    <div className="space-y-4">
      {/* Header do plano */}
      <div className="card border-n-green/30 bg-n-green/5">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-bold text-n-text text-base">{plano.t}</h3>
            <p className="text-n-subtle text-xs mt-1 leading-relaxed">{plano.f}</p>
          </div>
          <button
            onClick={copyPlan}
            className="shrink-0 text-xs text-n-subtle hover:text-n-cyan transition-colors border border-n-border rounded-lg px-2 py-1"
            title="Copiar plano"
          >
            📋
          </button>
        </div>
      </div>

      {/* Dias da semana */}
      <div className="space-y-2">
        {plano.s.map(dia => (
          <div
            key={dia.d}
            className={`card border ${DAY_COLORS[dia.d] || 'text-n-text border-n-border bg-transparent'}`}
          >
            <div className="font-bold text-sm mb-2">{dia.d}</div>
            {dia.b.map((b, i) => (
              <div key={i} className="flex gap-2 text-xs text-n-subtle leading-relaxed">
                <span className="shrink-0 mt-0.5 text-n-muted">→</span>
                <span>{b}</span>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* Dicas */}
      <div className="card border-n-gold/20 bg-n-gold/5">
        <div className="text-n-gold font-bold text-xs mb-2 tracking-wider">💡 DICAS</div>
        {plano.di.map((d, i) => (
          <p key={i} className="text-n-subtle text-xs leading-relaxed">• {d}</p>
        ))}
      </div>

      {/* Revisão */}
      <div className="card border-n-blue/20 bg-n-blue/5">
        <div className="text-n-blue font-bold text-xs mb-1 tracking-wider">🔄 SISTEMA DE REVISÃO</div>
        <p className="text-n-subtle text-xs leading-relaxed">{plano.re}</p>
      </div>
    </div>
  )
}

function EstrategiaTab({ respostas }) {
  const foco = respostas.foco || 'Escola'
  const est  = ESTRATEGIAS[foco] || ESTRATEGIAS['Escola']
  const dificuldades = respostas.dificuldade ? respostas.dificuldade.split(', ') : []

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className={`card ${est.corBorder} ${est.corBg}`}>
        <div className="flex items-center gap-3">
          <span className="text-3xl">{est.emoji}</span>
          <div>
            <div className={`font-bold text-base ${est.cor}`}>{est.nome}</div>
            <div className="text-n-subtle text-xs mt-0.5">{est.subtitulo}</div>
          </div>
        </div>
      </div>

      {/* Visão geral */}
      <div className="card">
        <div className="text-n-subtle text-xs font-semibold tracking-wider mb-2">📌 {est.visaoGeral.titulo.toUpperCase()}</div>
        {est.visaoGeral.itens.map((item, i) => (
          <div key={i} className="flex gap-2 text-xs text-n-subtle leading-relaxed mb-1">
            <span className="shrink-0 text-n-muted mt-0.5">•</span>
            <span>{item}</span>
          </div>
        ))}
      </div>

      {/* Cronograma */}
      <div>
        <div className="text-n-subtle text-xs font-semibold tracking-wider mb-2 px-1">📅 CRONOGRAMA</div>
        <div className="space-y-2">
          {est.cronograma.map((fase, i) => (
            <div key={i} className={`card border ${fase.cor}`}>
              <div className="flex items-center justify-between mb-1">
                <div className="font-semibold text-n-text text-xs">{fase.fase}</div>
                <div className="text-n-muted text-xs">{fase.periodo}</div>
              </div>
              <p className="text-n-subtle text-xs leading-relaxed">{fase.foco}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Matérias */}
      <div>
        <div className="text-n-subtle text-xs font-semibold tracking-wider mb-2 px-1">📊 MATÉRIAS MAIS COBRADAS</div>
        <div className="space-y-2">
          {est.materias.map((m, i) => {
            const isDificil = dificuldades.includes(m.nome)
            return (
              <div key={i} className={`card ${isDificil ? 'border-n-red/30 bg-n-red/5' : ''}`}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-n-text">{m.nome}</span>
                    {isDificil && (
                      <span className="text-n-red text-[10px] font-medium bg-n-red/10 px-1.5 py-0.5 rounded-full border border-n-red/20">
                        sua dificuldade
                      </span>
                    )}
                  </div>
                  <div className="flex gap-0.5">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <div
                        key={j}
                        className={`w-3 h-1.5 rounded-full ${j < m.peso ? 'bg-n-cyan' : 'bg-n-border'}`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-n-subtle text-xs leading-relaxed">{m.obs}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Dicas específicas */}
      <div className="card border-n-gold/20 bg-n-gold/5">
        <div className="text-n-gold font-bold text-xs mb-2 tracking-wider">🎯 DICAS DESTA BANCA</div>
        {est.dicasBanca.map((d, i) => (
          <div key={i} className="flex gap-2 text-xs text-n-subtle leading-relaxed mb-1.5">
            <span className="shrink-0 text-n-gold mt-0.5">→</span>
            <span>{d}</span>
          </div>
        ))}
      </div>

      {/* Materiais */}
      <div>
        <div className="text-n-subtle text-xs font-semibold tracking-wider mb-2 px-1">📚 MATERIAIS RECOMENDADOS</div>
        <div className="space-y-2">
          {est.materiais.map((m, i) => (
            <div key={i} className="card">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-n-text text-xs font-semibold">{m.nome}</div>
                  <div className="text-n-subtle text-xs mt-0.5">{m.desc}</div>
                </div>
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 mt-0.5 ${
                  m.tipo === 'Essencial'    ? 'text-n-red border-n-red/30 bg-n-red/10' :
                  m.tipo === 'Recomendado' ? 'text-n-gold border-n-gold/30 bg-n-gold/10' :
                                             'text-n-green border-n-green/30 bg-n-green/10'
                }`}>
                  {m.tipo}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default function PlanScreen({ respostas, checkinCount, planTab, onTabChange, onGoToChat, onAdminAttempt, onLogout, showToast }) {
  const [showMenu, setShowMenu]     = useState(false)
  const [showAdmin, setShowAdmin]   = useState(false)
  const [adminPin, setAdminPin]     = useState('')
  const nome = respostas?.nome || 'você'

  const tryAdmin = () => {
    if (onAdminAttempt(adminPin)) {
      setShowAdmin(false); setShowMenu(false); setAdminPin('')
    } else {
      showToast('PIN incorreto')
      setAdminPin('')
    }
  }

  const TABS = [
    { id: 'plano',     label: '📋 Plano' },
    { id: 'estrategia', label: '🎯 Estratégia' },
  ]

  return (
    <div className="flex-1 flex flex-col bg-n-bg overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-n-border shrink-0 relative">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-n-cyan/10 border border-n-cyan/30 flex items-center justify-center">
            <span className="text-sm font-black text-n-cyan font-mono">N</span>
          </div>
          <div>
            <div className="font-bold text-sm text-n-text">NORTE</div>
            <div className="text-n-green text-xs">online agora</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => onGoToChat(false)}
            className="text-xs border border-n-border text-n-subtle hover:border-n-cyan hover:text-n-cyan px-3 py-1.5 rounded-lg transition-all"
          >
            💬 Chat
          </button>
          <button
            onClick={() => setShowMenu(m => !m)}
            className="w-8 h-8 flex items-center justify-center text-n-subtle hover:text-n-text rounded-lg hover:bg-n-surface transition-all text-lg"
          >
            ⋮
          </button>
        </div>

        {/* Dropdown menu */}
        {showMenu && (
          <div className="absolute top-14 right-4 z-40 bg-n-card border border-n-border rounded-2xl shadow-2xl w-56 overflow-hidden animate-fade-in">
            {checkinCount > 0 && (
              <div className="px-4 py-3 border-b border-n-border">
                <div className="text-n-subtle text-xs">Check-ins realizados</div>
                <div className="text-n-gold font-bold text-lg">{checkinCount}</div>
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

      {/* Welcome banner */}
      <div className="px-4 pt-4 pb-2 shrink-0">
        <div className="bg-n-surface border border-n-border rounded-2xl px-4 py-3">
          <p className="text-n-text text-sm font-medium">
            Fala, <span className="text-n-cyan">{nome}</span>! Aqui está seu plano personalizado. 🧭
          </p>
          <p className="text-n-subtle text-xs mt-1">Não precisa ser perfeito, só precisa continuar.</p>
          <button
            onClick={() => onGoToChat(true)}
            className="mt-3 w-full py-2 rounded-xl bg-n-green/10 border border-n-green/30 text-n-green text-xs font-semibold hover:bg-n-green/20 transition-all active:scale-[0.98]"
          >
            ⏰ Fazer check-in semanal
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 py-2 shrink-0">
        {TABS.map(tab => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={`flex-1 py-2 rounded-xl text-sm font-semibold transition-all duration-150 ${
              planTab === tab.id
                ? 'bg-n-surface border border-n-border text-n-text'
                : 'text-n-subtle hover:text-n-text'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <div key={planTab} className="animate-fade-in">
          {planTab === 'plano'      && <PlanTab      respostas={respostas} />}
          {planTab === 'estrategia' && <EstrategiaTab respostas={respostas} />}
        </div>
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
