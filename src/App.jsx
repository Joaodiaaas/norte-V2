import { useState, useEffect, useCallback } from 'react'
import { supabase, saveUser, loadUser } from './lib/supabase'
import PaywallScreen   from './screens/PaywallScreen'
import LoginScreen     from './screens/LoginScreen'
import OnboardingScreen from './screens/OnboardingScreen'
import PlanScreen      from './screens/PlanScreen'
import ChatScreen      from './screens/ChatScreen'
import AdminScreen     from './screens/AdminScreen'

const ADMIN_PIN = import.meta.env.VITE_ADMIN_PIN || 'StudySwapNorteIFPJM2711'

const DEFAULT_STATE = {
  screen: 'paywall',   // paywall | login | onboarding | plan | chat | admin
  email: '',
  respostas: {},
  checkinCount: 0,
  messages: [],
  checkinPhase: 0,
  planTab: 'plano',
  toast: '',
}

export default function App() {
  const [s, setS] = useState({ ...DEFAULT_STATE, screen: 'loading' })

  const update = (patch) => setS(prev => ({ ...prev, ...patch }))

  const showToast = useCallback((msg) => {
    update({ toast: msg })
    setTimeout(() => update({ toast: '' }), 3000)
  }, [])

  // ── Persist ──────────────────────────────────────────────────
  const persist = useCallback(async (patch) => {
    const merged = { ...s, ...patch }
    const local = {
      email: merged.email,
      respostas: merged.respostas,
      messages: merged.messages.slice(-100),
      checkinCount: merged.checkinCount,
      checkinPhase: merged.checkinPhase,
    }
    try { localStorage.setItem('norte-v2', JSON.stringify(local)) } catch {}
    if (supabase && merged.email) {
      await saveUser({
        email: merged.email,
        nome: merged.respostas?.nome,
        serie: merged.respostas?.serie,
        foco: merged.respostas?.foco,
        dificuldade: merged.respostas?.dificuldade,
        rotina: merged.respostas?.rotina,
        horas: merged.respostas?.horas,
        sentimento: merged.respostas?.sentimento,
        checkins: merged.checkinCount,
        plano_json: JSON.stringify({ messages: merged.messages.slice(-100), checkinPhase: merged.checkinPhase }),
        ultimo_acesso: new Date().toISOString(),
      })
    }
  }, [s])

  // ── Init ─────────────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      try {
        const raw = localStorage.getItem('norte-v2')
        if (!raw) { update({ screen: 'paywall' }); return }
        const local = JSON.parse(raw)
        if (!local.email) { update({ screen: 'paywall' }); return }

        let data = local
        if (supabase) {
          const remote = await loadUser(local.email)
          if (remote) {
            const pj = remote.plano_json ? JSON.parse(remote.plano_json) : {}
            data = {
              email: remote.email,
              respostas: {
                nome: remote.nome, serie: remote.serie, foco: remote.foco,
                dificuldade: remote.dificuldade, rotina: remote.rotina,
                horas: remote.horas, sentimento: remote.sentimento,
              },
              messages: pj.messages || [],
              checkinCount: remote.checkins || 0,
              checkinPhase: pj.checkinPhase || 0,
            }
          }
        }

        const hasFinishedOnboarding = data.respostas?.foco && data.respostas?.horas
        update({
          screen: hasFinishedOnboarding ? 'plan' : 'onboarding',
          email: data.email,
          respostas: data.respostas || {},
          messages: data.messages || [],
          checkinCount: data.checkinCount || 0,
          checkinPhase: data.checkinPhase || 0,
        })
      } catch {
        update({ screen: 'paywall' })
      }
    }
    init()
  }, [])

  // ── Actions ──────────────────────────────────────────────────
  const handleLogin = (email) => {
    update({ email, screen: 'onboarding' })
    try { localStorage.setItem('norte-v2', JSON.stringify({ email, respostas: {}, messages: [], checkinCount: 0, checkinPhase: 0 })) } catch {}
  }

  const handleOnboardingDone = async (respostas) => {
    const patch = { respostas, screen: 'plan', messages: [] }
    update(patch)
    await persist({ ...patch })
  }

  const handleGoToChat = (autoCheckin = false) => {
    update({ screen: 'chat', checkinPhase: autoCheckin ? 1 : 0 })
  }

  const handleChatUpdate = async (patch) => {
    update(patch)
    await persist(patch)
  }

  const handleAdminAttempt = (pin) => {
    if (pin === ADMIN_PIN) { update({ screen: 'admin' }); return true }
    return false
  }

  const handleLogout = () => {
    try { localStorage.removeItem('norte-v2') } catch {}
    setS({ ...DEFAULT_STATE })
  }

  const handleBackToPlan = () => update({ screen: 'plan' })

  // ── Render ───────────────────────────────────────────────────
  if (s.screen === 'loading') {
    return (
      <div className="h-screen flex items-center justify-center bg-n-bg">
        <div className="w-8 h-8 rounded-full border-2 border-n-green border-t-transparent animate-spin" />
      </div>
    )
  }

  const common = { showToast }

  return (
    <div className="h-screen flex flex-col bg-n-bg font-sans overflow-hidden">
      {s.toast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-n-card border border-n-border px-4 py-2 rounded-full text-sm text-n-text shadow-xl animate-fade-in">
          {s.toast}
        </div>
      )}

      {s.screen === 'paywall' && (
        <PaywallScreen onContinue={() => update({ screen: 'login' })} {...common} />
      )}
      {s.screen === 'login' && (
        <LoginScreen
          onLogin={handleLogin}
          onBack={() => update({ screen: 'paywall' })}
          {...common}
        />
      )}
      {s.screen === 'onboarding' && (
        <OnboardingScreen
          email={s.email}
          onDone={handleOnboardingDone}
          {...common}
        />
      )}
      {s.screen === 'plan' && (
        <PlanScreen
          respostas={s.respostas}
          checkinCount={s.checkinCount}
          planTab={s.planTab}
          onTabChange={(t) => update({ planTab: t })}
          onGoToChat={handleGoToChat}
          onAdminAttempt={handleAdminAttempt}
          onLogout={handleLogout}
          {...common}
        />
      )}
      {s.screen === 'chat' && (
        <ChatScreen
          respostas={s.respostas}
          messages={s.messages}
          checkinCount={s.checkinCount}
          checkinPhase={s.checkinPhase}
          onUpdate={handleChatUpdate}
          onBackToPlan={handleBackToPlan}
          onAdminAttempt={handleAdminAttempt}
          onLogout={handleLogout}
          email={s.email}
          {...common}
        />
      )}
      {s.screen === 'admin' && (
        <AdminScreen onBack={() => update({ screen: s.messages.length > 0 ? 'chat' : 'plan' })} />
      )}
    </div>
  )
}
