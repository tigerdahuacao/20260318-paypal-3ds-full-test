'use client'

import Link from 'next/link'
import { ArrowRight, Check, AlertCircle, X, Shield, Info, Loader, Ban, ShieldX, ShieldOff } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ThreeDSScenario, IconName } from '@/utils/scenarios'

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

interface ScenarioCardProps {
  scenario: ThreeDSScenario
}

export function ScenarioCard({ scenario }: ScenarioCardProps) {
  const Icon = ICON_MAP[scenario.iconName]

  return (
    <Link
      href={`/scenario/${scenario.id}`}
      className={cn(
        'group flex flex-col rounded-xl border p-5 transition-all duration-200',
        scenario.bgColor,
        scenario.borderColor,
        'hover:shadow-md hover:scale-[1.02]'
      )}
    >
      <div className="flex items-start justify-between">
        <div className={cn('flex h-10 w-10 items-center justify-center rounded-lg bg-card shadow-sm')}>
          <Icon className={cn('h-5 w-5', scenario.iconColor)} aria-hidden="true" />
        </div>
        <span className="flex h-6 items-center rounded-md bg-card px-2 text-xs font-medium text-foreground shadow-sm">
          Status: {scenario.status}
        </span>
      </div>

      <div className="mt-4 flex-1">
        <h3 className="text-base font-semibold text-foreground">{scenario.name}</h3>
        <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
          {scenario.description}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-xs font-medium',
              scenario.liabilityShift === 'POSSIBLE'
                ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                : scenario.liabilityShift === 'NO'
                ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
            )}
          >
            {scenario.liabilityShift === 'POSSIBLE'
              ? '责任转移'
              : scenario.liabilityShift === 'NO'
              ? '无责任转移'
              : '待确定'}
          </span>
        </div>
        <span className="flex items-center text-sm font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
          查看详情
          <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
        </span>
      </div>
    </Link>
  )
}
