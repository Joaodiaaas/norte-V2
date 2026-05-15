import { useState } from 'react'

export default function LoginScreen({ onLogin, onBack }) {
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')

  const validate = (e) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())

  const handle = () => {
    const v = email.trim()
    if (!v) { setError('Digite seu email'); return }
    if (!validate(v)) { setError('Email inválido'); return }
    onLogin(v)
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center px-5 bg-n-bg">
      <div className="w-full max-w-sm space-y-6 animate-slide-up">
        <div className="text-center">
          <div className="w-14 h-14 rounded-2xl bg-n-cyan/10 border border-n-cyan/30 flex items-center justify-center mx-auto mb-4">
            <span className="text-xl font-black text-n-cyan font-mono">N</span>
          </div>
          <h2 className="text-xl font-bold text-white">Entre no NORTE</h2>
          <p className="text-n-subtle text-sm mt-1">Seu email pra salvar seu progresso</p>
        </div>

        <div className="space-y-2">
          <input
            type="email"
            autoFocus
            value={email}
            onChange={e => { setEmail(e.target.value); setError('') }}
            onKeyDown={e => e.key === 'Enter' && handle()}
            placeholder="seu@email.com"
            className={`w-full bg-n-surface border ${error ? 'border-n-red' : 'border-n-border'} rounded-xl px-4 py-3.5 text-n-text text-sm outline-none focus:border-n-cyan transition-colors`}
          />
          {error && <p className="text-n-red text-xs px-1">{error}</p>}
        </div>

        <button onClick={handle} className="btn-primary">Entrar</button>

        <button onClick={onBack} className="w-full text-center text-n-subtle text-sm hover:text-n-text transition-colors">
          ← Voltar
        </button>
      </div>
    </div>
  )
}
