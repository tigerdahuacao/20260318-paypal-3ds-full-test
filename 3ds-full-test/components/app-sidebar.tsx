'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Home, Settings, CreditCard, Menu, Check, AlertCircle, X, Shield, Info, Loader, Ban, ShieldX, ShieldOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import { SCENARIO_GROUPS, type IconName } from '@/utils/scenarios'
import { Button } from '@/components/ui/button'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet'
import { Spinner } from '@/components/ui/spinner'

const ICON_MAP: Record<IconName, React.ComponentType<{ className?: string }>> = {
  'check': Check,
  'alert-circle': AlertCircle,
  'x': X,
  'shield': Shield,
  'info': Info,
  'loader': Loader,
  'ban': Ban,
  'shield-x': ShieldX,
  'shield-off': ShieldOff,
}

const navItems = [
  { href: '/', label: '场景列表', icon: Home },
  { href: '/config', label: '配置管理', icon: Settings },
]

const groupOrder = ['liability-possible', 'enrollment-issue', 'do-not-continue'] as const

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-3 border-b border-sidebar-border px-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary">
          <CreditCard className="h-5 w-5 text-primary-foreground" />
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-sidebar-foreground">PayPal 3DS</span>
          <span className="text-xs text-muted-foreground">测试工程</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 p-3">
        <div className="mb-2 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          导航
        </div>
        {navItems.map((item) => {
          const Icon = item.icon
          const isActive = mounted && pathname === item.href
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-primary text-primary-foreground'
                  : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
              )}
              aria-current={isActive ? 'page' : undefined}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          )
        })}

        <div className="mb-2 mt-6 px-2 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          测试场景 (9)
        </div>
        
        {!mounted ? (
          <div className="flex items-center justify-center py-8">
            <Spinner className="h-5 w-5 text-muted-foreground" />
          </div>
        ) : (
          <ScrollArea className="h-[calc(100vh-120px)]">
            <div className="space-y-1 pr-3">
              {groupOrder.map((groupKey, groupIndex) => {
                const group = SCENARIO_GROUPS[groupKey]
                return (
                  <div key={groupKey}>
                    <div className="mb-1 mt-3 px-2">
                      <div className="text-xs font-medium text-muted-foreground">{group.label}</div>
                      <div className="text-[10px] text-muted-foreground/70">{group.description}</div>
                    </div>
                    
                    {group.scenarios.map((scenario) => {
                      const Icon = ICON_MAP[scenario.iconName]
                      const scenarioPath = `/scenario/${scenario.id}`
                      const isActive = pathname === scenarioPath
                      return (
                        <Link
                          key={scenario.id}
                          href={scenarioPath}
                          onClick={onNavigate}
                          className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition-colors',
                            isActive
                              ? 'bg-primary text-primary-foreground'
                              : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground'
                          )}
                          aria-current={isActive ? 'page' : undefined}
                        >
                          <Icon className={cn('h-4 w-4 shrink-0', isActive ? '' : scenario.iconColor)} aria-hidden="true" />
                          <span className="truncate text-xs">{scenario.name}</span>
                          <span
                            className={cn(
                              'ml-auto flex h-5 min-w-5 items-center justify-center rounded px-1 text-[10px] font-medium',
                              isActive ? 'bg-primary-foreground/20 text-primary-foreground' : 'bg-muted text-muted-foreground'
                            )}
                          >
                            #{scenario.caseNumber}
                          </span>
                        </Link>
                      )
                    })}
                    
                    {groupIndex < groupOrder.length - 1 && (
                      <div className="my-3 border-t border-dashed border-sidebar-border" />
                    )}
                  </div>
                )
              })}
            </div>
          </ScrollArea>
        )}
      </nav>

      <div className="border-t border-sidebar-border p-4">
        <p className="text-xs text-muted-foreground">
          基于 PayPal 官方文档构建
        </p>
      </div>
    </div>
  )
}

export function AppSidebar() {
  return (
    <aside className="hidden w-80 shrink-0 border-r border-sidebar-border bg-sidebar lg:block">
      <SidebarContent />
    </aside>
  )
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="打开菜单"
        >
          <Menu className="h-5 w-5" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-80 p-0">
        <SheetTitle className="sr-only">导航菜单</SheetTitle>
        <SidebarContent onNavigate={() => setOpen(false)} />
      </SheetContent>
    </Sheet>
  )
}
