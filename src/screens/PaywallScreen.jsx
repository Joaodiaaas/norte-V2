export default function PaywallScreen({ onContinue }) {
  return (
    <div className="flex-1 flex flex-col items-center justify-between overflow-y-auto bg-n-bg px-5 py-8">
      {/* Hero */}
      <div className="flex flex-col items-center text-center pt-6">
        <div className="w-16 h-16 rounded-2xl bg-n-cyan/10 border border-n-cyan/30 flex items-center justify-center mb-4">
          <span className="text-2xl font-black text-n-cyan font-mono">N</span>
        </div>
        <h1 className="text-3xl font-black text-white tracking-tight">NORTE</h1>
        <p className="text-n-subtle text-xs font-medium mt-1 tracking-widest uppercase">por StudySwap</p>
        <p className="text-n-subtle text-sm mt-4 max-w-xs leading-relaxed">
          Seu mentor de estudos pessoal. Não é professor — é quem te ajuda a <span className="text-n-text">organizar, manter ritmo e chegar lá.</span>
        </p>
      </div>

      {/* Features */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-sm my-8">
        {[
          { icon: '📋', label: 'Plano personalizado' },
          { icon: '🔄', label: 'Check-ins semanais' },
          { icon: '🎯', label: 'Foco no vestibular' },
          { icon: '🧭', label: 'Estratégia por banca' },
        ].map(f => (
          <div key={f.label} className="card flex items-center gap-3">
            <span className="text-xl">{f.icon}</span>
            <span className="text-xs font-medium text-n-text leading-tight">{f.label}</span>
          </div>
        ))}
      </div>

      {/* Beta badge */}
      <div className="w-full max-w-sm space-y-3">
        <div className="card border-n-green/30 bg-n-green/5 text-center">
          <div className="text-n-green font-bold text-lg">Grátis — Beta</div>
          <div className="text-n-subtle text-xs mt-1">Acesso completo durante o período beta</div>
        </div>

        <button
          onClick={onContinue}
          className="btn-primary text-base font-bold"
        >
          Começar agora 🧭
        </button>
        <p className="text-center text-n-muted text-xs">Sem necessidade de cartão</p>
      </div>
    </div>
  )
}
