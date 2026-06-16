import { useUIStore } from '@/stores/uiStore'
import { useCallback } from 'react'

export function useToast() {
  const { addToast, removeToast } = useUIStore()

  const toast = useCallback(
    ({
      title,
      description,
      type = 'info',
      duration = 4000,
    }: {
      title: string
      description?: string
      type?: 'success' | 'error' | 'warning' | 'info'
      duration?: number
    }) => {
      const id = `toast-${Date.now()}`
      addToast({ title, description, type, duration })
      if (duration > 0) {
        setTimeout(() => removeToast(id), duration)
      }
    },
    [addToast, removeToast]
  )

  return { toast }
}
