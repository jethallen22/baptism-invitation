import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { isCurrentUserAdmin } from '../services/admin'

// status: 'loading' | 'signed-out' | 'not-admin' | 'admin' | 'error'
export function useAdminSession() {
  const [state, setState] = useState({ status: 'loading', session: null })

  useEffect(() => {
    let active = true

    async function resolve(session) {
      if (!session) return active && setState({ status: 'signed-out', session: null })
      try {
        const admin = await isCurrentUserAdmin(session.user.id)
        if (active) setState({ status: admin ? 'admin' : 'not-admin', session })
      } catch {
        if (active) setState({ status: 'error', session })
      }
    }

    supabase.auth.getSession().then(({ data }) => resolve(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      // Defer: calling Supabase inside this callback can deadlock the auth lock.
      setTimeout(() => resolve(session), 0)
    })
    return () => {
      active = false
      listener.subscription.unsubscribe()
    }
  }, [])

  return state
}
