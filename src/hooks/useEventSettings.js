import { getEventSettings } from '../services/event'
import { useAsync } from './useAsync'

export function useEventSettings() {
  const { data, error, loading, reload } = useAsync(() => getEventSettings(), [])
  return { event: data, error, loading, reload }
}
