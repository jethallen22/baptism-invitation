import { supabase } from '../lib/supabase'

let cache = null

export function getEventSettings({ fresh = false } = {}) {
  if (!cache || fresh) {
    cache = supabase
      .from('event_settings')
      .select('*')
      .eq('id', 1)
      .single()
      .then(({ data, error }) => {
        if (error) {
          cache = null
          throw error
        }
        return data
      })
  }
  return cache
}

export async function updateEventSettings(values) {
  const { data, error } = await supabase.from('event_settings').update(values).eq('id', 1).select().single()
  if (error) throw error
  cache = Promise.resolve(data)
  return data
}
