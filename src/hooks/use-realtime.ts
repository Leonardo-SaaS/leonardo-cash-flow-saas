import { useEffect, useRef } from 'react'
import { stores } from '@/lib/mock-store'

export function useRealtime(
  collectionName: string,
  callback: (data: any) => void,
  enabled: boolean = true,
) {
  const callbackRef = useRef(callback)
  callbackRef.current = callback

  useEffect(() => {
    if (!enabled) return

    const storeName = collectionName as keyof typeof stores
    const store = stores[storeName]

    if (!store) {
      console.warn(`[useRealtime] Mock store for collection '${collectionName}' not found.`)
      return
    }

    const unsubscribe = store.subscribe(() => {
      callbackRef.current({ action: 'mock_update' })
    })

    return () => unsubscribe()
  }, [collectionName, enabled])
}

export default useRealtime
