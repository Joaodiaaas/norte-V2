import { useEffect, useState } from 'react'
import { getAllUsers } from '../lib/supabase'

export default function AdminScreen({ onBack }) {
  const [users, setUsers]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getAllUsers().then(data => {
      setUsers(data)
      setLoading(false)
    })
  }, [])

  const stats = {
    total: users.length,
    comCheckin: users.filter(u => (u.checkins || 0) > 0).length,
    totalCheckins: users.reduce((s, u) => s + (u.checkins || 0), 0),
  }

  const focoCount = {}
  users.forEach(u => { if (u.foco) focoCount[u.foco] = (focoCount[u.foco] || 0) + 1 })
  const focoEntries = Object.entries(focoCount).sort((a, b) => b[1] - a[1])

  return (
    <div className="flex-1 flex flex-col bg-n-bg overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-n-border shrink-0">
        <button onClick={onBack} className="text-n-subtle hover:text-n-cyan text-sm transition-colors">← Voltar</button>
        <div>
          <div className="font-bold text-sm text-n-text">NORTE ADMIN</div>
          <div className="text-n-red text-xs">acesso restrito</div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="w-6 h-6 rounded-full border-2 border-n-green border-t-transparent animate-spin" />
          </div>
        ) : (
          <>
            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="card text-center">
                <div className="text-n-green text-2xl font-black">{stats.total}</div>
                <div className="text-n-subtle text-xs mt-1">Alunos</div>
              </div>
              <div className="card text-center">
                <div className="text-n-gold text-2xl font-black">{stats.comCheckin}</div>
                <div className="text-n-subtle text-xs mt-1">Com check-in</div>
              </div>
              <div className="card text-center">
                <div className="text-n-blue text-2xl font-black">{stats.totalCheckins}</div>
                <div className="text-n-subtle text-xs mt-1">Check-ins total</div>
              </div>
            </div>

            {/* Focos */}
            {focoEntries.length > 0 && (
              <div className="card">
                <div className="text-n-subtle text-xs font-semibold tracking-wider mb-3">DISTRIBUIÇÃO POR FOCO</div>
                <div className="space-y-2">
                  {focoEntries.map(([foco, count]) => (
                    <div key={foco} className="flex items-center gap-3">
                      <span className="text-n-text text-xs w-28 shrink-0">{foco}</span>
                      <div className="flex-1 h-1.5 bg-n-border rounded-full overflow-hidden">
                        <div
                          className="h-full bg-n-cyan rounded-full transition-all"
                          style={{ width: `${(count / stats.total) * 100}%` }}
                        />
                      </div>
                      <span className="text-n-subtle text-xs w-4 text-right">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Users list */}
            <div>
              <div className="text-n-muted text-xs font-semibold tracking-wider mb-2">
                {users.length} ALUNO{users.length !== 1 ? 'S' : ''}
              </div>
              {users.length === 0 ? (
                <p className="text-n-subtle text-sm text-center py-8">Nenhum aluno ainda.</p>
              ) : (
                <div className="space-y-2">
                  {users.map(u => (
                    <div key={u.email} className="card">
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div>
                          <div className="font-semibold text-n-text text-sm">{u.nome || '—'}</div>
                          <div className="text-n-subtle text-xs">{u.email}</div>
                        </div>
                        {(u.checkins || 0) > 0 && (
                          <span className="text-n-gold text-xs font-semibold bg-n-gold/10 border border-n-gold/20 px-2 py-0.5 rounded-full shrink-0">
                            {u.checkins} ck
                          </span>
                        )}
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {u.serie && (
                          <span className="text-n-subtle text-xs bg-n-surface border border-n-border px-2 py-0.5 rounded-full">{u.serie}</span>
                        )}
                        {u.foco && (
                          <span className="text-n-cyan text-xs bg-n-cyan/10 border border-n-cyan/20 px-2 py-0.5 rounded-full">{u.foco}</span>
                        )}
                        {u.horas && (
                          <span className="text-n-gold text-xs bg-n-gold/10 border border-n-gold/20 px-2 py-0.5 rounded-full">{u.horas}</span>
                        )}
                        {u.sentimento && (
                          <span className="text-n-purple text-xs bg-n-purple/10 border border-n-purple/20 px-2 py-0.5 rounded-full">{u.sentimento}</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
