import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key) : null

export async function saveUser(data) {
  if (!supabase) return
  const { error } = await supabase.from('usuarios').upsert(data, { onConflict: 'email' })
  if (error) console.error('Supabase save:', error)
}

export async function loadUser(email) {
  if (!supabase) return null
  const { data, error } = await supabase.from('usuarios').select('*').eq('email', email).single()
  if (error) return null
  return data
}

export async function getAllUsers() {
  if (!supabase) return []
  const { data, error } = await supabase.from('usuarios').select('*').order('criado_em', { ascending: false })
  if (error) return []
  return data || []
}
