'use client'

import { useEffect, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { useTheme } from 'next-themes'
import { Settings, CreditCard, Moon, Sun, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'

// Dynamic import with SSR disabled to prevent hydration mismatch
const MobileSidebar = dynamic(
  () => import('@/components/app-sidebar').then((mod) => mod.MobileSidebar),
  { 
    ssr: false,
    loading: () => (
      <Button variant="ghost" size="icon" className="lg:hidden" disabled>
        <Menu className="h-5 w-5" />
      </Button>
    )
  }
)

export function AppHeader() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <header className="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-border bg-background/95 px-4 backdrop-blur supports-[backdrop-filter]:bg-background/60 lg:px-6">
      <div className="flex items-center gap-3">
        <MobileSidebar />
        <div className="flex items-center gap-2 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <CreditCard className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-sm font-semibold">PayPal 3DS</span>
        </div>
      </div>
      
      <div className="flex items-center gap-2">
        {mounted && (
          <Button 
            variant="ghost" 
            size="icon"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'}
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </Button>
        )}
        <Button variant="ghost" size="icon" asChild>
          <Link href="/config" aria-label="配置设置">
            <Settings className="h-5 w-5" />
          </Link>
        </Button>
      </div>
    </header>
  )
}
