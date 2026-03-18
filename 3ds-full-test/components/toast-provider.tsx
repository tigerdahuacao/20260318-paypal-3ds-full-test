'use client'

import { Toaster } from 'sonner'

export function ToastProvider() {
  return (
    <Toaster
      position="top-right"
      toastOptions={{
        classNames: {
          success: 'bg-success text-success-foreground border-success',
          error: 'bg-destructive text-destructive-foreground border-destructive',
          info: 'bg-info text-info-foreground border-info',
        },
      }}
    />
  )
}
