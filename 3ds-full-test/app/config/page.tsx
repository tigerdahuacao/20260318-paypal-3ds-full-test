import { ConfigForm } from '@/components/config-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { CreditCard, Shield, Zap } from 'lucide-react'

export default function ConfigPage() {
  return (
    <div className="container mx-auto max-w-4xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">配置管理</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          管理您的 PayPal API 凭证和全局设置
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="lg:col-span-1">
          <ConfigForm />
        </div>

        <div className="space-y-4 lg:col-span-1">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <CreditCard className="h-4 w-4 text-primary" />
                PayPal 3DS 简介
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                3D Secure (3DS) 是一种安全协议，用于在线信用卡和借记卡交易的额外验证层。
                它通过要求持卡人在交易过程中进行身份验证来减少欺诈风险。
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Shield className="h-4 w-4 text-primary" />
                责任转移
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                成功的 3DS 验证可以将欺诈交易的财务责任从商户转移到发卡行。
                这意味着如果经过验证的交易被证明是欺诈性的，发卡行将承担损失。
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-base">
                <Zap className="h-4 w-4 text-primary" />
                测试环境
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                本测试工程使用 PayPal 沙箱环境模拟各种 3DS 验证场景。
                您可以在此测试不同的验证结果，而无需使用真实的支付凭证。
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
