import { useState, useEffect, useCallback } from 'react'
import pb from '@/lib/pocketbase/client'
import { useRealtime } from '@/hooks/use-realtime'
import { Method } from '@/types'
import { getMethods } from '@/services/methods'

export function useMethods() {
  const [methods, setMethods] = useState<Method[]>([])
  const [loading, setLoading] = useState(true)

  const loadMethods = useCallback(async () => {
    if (!pb.authStore.record) return
    try {
      const records = await getMethods()
      setMethods(records)
    } catch (e) {
      console.error(e)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    loadMethods()
  }, [loadMethods])

  useRealtime(
    'methods',
    () => {
      loadMethods()
    },
    !!pb.authStore.record,
  )

  return { methods, loading, loadMethods }
}
