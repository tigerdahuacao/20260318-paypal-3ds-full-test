import { SCENARIOS } from '@/utils/scenarios'
import { ScenarioCard } from '@/components/scenario-card'
import { Shield, CreditCard, CheckCircle } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">
          3DS 测试场景
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          选择一个场景来模拟不同的 3D Secure 验证结果
        </p>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2">
        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">9 种场景</p>
            <p className="text-xs text-muted-foreground">完整覆盖所有验证状态</p>
          </div>
        </div>

        <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <CreditCard className="h-5 w-5 text-primary" />
          </div>
          <div>
            <a className="text-sm font-medium text-foreground" href='https://developer.paypal.com/docs/checkout/advanced/customize/3d-secure/response-parameters/' target='_blank'>PayPal API</a>
            <p className="text-xs text-muted-foreground" >官方文档规范参考</p>
          </div>
        </div>

        {/* <div className="flex items-center gap-3 rounded-lg border border-border bg-card p-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
            <CheckCircle className="h-5 w-5 text-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-foreground">Mock 数据</p>
            <p className="text-xs text-muted-foreground">安全的测试环境</p>
          </div>
        </div> */}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {SCENARIOS.map((scenario) => (
          <ScenarioCard key={scenario.status} scenario={scenario} />
        ))}
      </div>

      <div className="mt-8 rounded-lg border border-border bg-muted/50 p-4">
        <h2 className="text-sm font-medium text-foreground">关于 authentication_status</h2>
        <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
          authentication_status 是 PayPal 3DS API 响应中的关键字段，表示持卡人身份验证的结果。
          不同的状态值对应不同的处理逻辑和责任转移情况。点击上方卡片查看每种状态的详细说明和处理建议。
        </p>
      </div>
    </div>
  )
}
