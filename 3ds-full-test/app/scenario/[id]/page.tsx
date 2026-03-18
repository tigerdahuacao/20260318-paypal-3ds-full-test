export const runtime = 'edge';

// Scenario detail page - displays 3DS test case information
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, HelpCircle, Check, AlertCircle, X, Shield, Info, Loader, Ban, ShieldX, ShieldOff } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { getScenarioById, SCENARIOS, type IconName } from '@/utils/scenarios'
import { ApiResponseViewer } from '@/components/api-response-viewer'
import { cn } from '@/lib/utils'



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

interface ScenarioPageProps {
  params: Promise<{ id: string }>
}

// export function generateStaticParams() {
//   return SCENARIOS.map((scenario) => ({
//     id: scenario.id,
//   }))
// }

export async function generateMetadata({ params }: ScenarioPageProps) {
  const { id } = await params
  const scenario = getScenarioById(id)
  if (!scenario) {
    return { title: '场景未找到 - PayPal 3DS 测试' }
  }
  return {
    title: `Case ${scenario.caseNumber}: ${scenario.name} - PayPal 3DS 测试`,
    description: scenario.description,
  }
}

export default async function ScenarioPage({ params }: ScenarioPageProps) {
  const { id } = await params
  const scenario = getScenarioById(id)

  if (!scenario) {
    notFound()
  }

  const Icon = ICON_MAP[scenario.iconName]

  return (
    <TooltipProvider>
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6">
          <Button variant="ghost" size="sm" asChild className="-ml-2">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              返回场景列表
            </Link>
          </Button>
        </div>

        <div className="mb-8">
          <div className="flex items-start gap-4">
            <div
              className={cn(
                'flex h-14 w-14 items-center justify-center rounded-xl',
                scenario.bgColor,
                scenario.borderColor,
                'border'
              )}
            >
              <Icon className={cn('h-7 w-7', scenario.iconColor)} aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="secondary" className="text-xs">
                  Test Case #{scenario.caseNumber}
                </Badge>
                {scenario.isChallenge && (
                  <Badge variant="outline" className="text-xs border-blue-300 text-blue-600 dark:border-blue-700 dark:text-blue-400">
                    Challenge Flow
                  </Badge>
                )}
              </div>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground">
                {scenario.name}
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">{scenario.description}</p>
            </div>
          </div>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">详细说明</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {scenario.details}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">参数详情</CardTitle>
              <CardDescription>3DS API 响应中的关键参数</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      enrollment_status
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" aria-label="帮助" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>表示卡片是否已注册 3DS 服务</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="rounded bg-card px-2 py-1 font-mono text-sm text-primary">
                      {scenario.enrollmentStatus}
                    </code>
                    <span className="text-xs text-muted-foreground">
                      {scenario.enrollmentStatus === 'Y'
                        ? '已注册'
                        : scenario.enrollmentStatus === 'N'
                        ? '未注册'
                        : scenario.enrollmentStatus === 'U'
                        ? '未知'
                        : '绕过'}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      authentication_status
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" aria-label="帮助" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>持卡人身份验证的结果状态</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <code className="rounded bg-card px-2 py-1 font-mono text-sm text-primary">
                      {scenario.authenticationStatus ?? 'N/A'}
                    </code>
                    <span className="text-xs text-muted-foreground">
                      {scenario.authenticationStatus === 'Y' ? '验证成功' :
                       scenario.authenticationStatus === 'A' ? '尝试验证' :
                       scenario.authenticationStatus === 'N' ? '验证失败' :
                       scenario.authenticationStatus === 'U' ? '验证不可用' :
                       scenario.authenticationStatus === 'R' ? '验证被拒' :
                       scenario.authenticationStatus === 'C' ? '需要挑战' :
                       '无验证状态'}
                    </span>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">
                      liability_shift
                    </span>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <HelpCircle className="h-3.5 w-3.5 text-muted-foreground" aria-label="帮助" />
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>欺诈交易责任是否转移至发卡行</p>
                      </TooltipContent>
                    </Tooltip>
                  </div>
                  <div className="mt-2 flex items-center gap-2">
                    <code
                      className={cn(
                        'rounded px-2 py-1 font-mono text-sm',
                        scenario.liabilityShift === 'POSSIBLE'
                          ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300'
                          : scenario.liabilityShift === 'NO'
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300'
                          : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300'
                      )}
                    >
                      {scenario.liabilityShift}
                    </code>
                  </div>
                </div>

                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">处理建议</span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {scenario.recommendation}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">推荐测试卡号</CardTitle>
              <CardDescription>{scenario.testCard.description}</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-foreground">Visa</span>
                  </div>
                  <code className="block rounded bg-card px-3 py-2 font-mono text-sm text-primary">
                    {scenario.testCard.visa}
                  </code>
                </div>
                <div className="rounded-lg border border-border bg-muted/50 p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-sm font-medium text-foreground">Mastercard</span>
                  </div>
                  <code className="block rounded bg-card px-3 py-2 font-mono text-sm text-primary">
                    {scenario.testCard.mastercard}
                  </code>
                </div>
              </div>
              <p className="mt-4 text-xs text-muted-foreground">
                有效期：任意未来日期（如 2028-12） | CVV：任意 3 位数字（Visa/Mastercard）
              </p>
            </CardContent>
          </Card>

          <ApiResponseViewer scenario={scenario} />

          <Card>
            <CardHeader>
              <CardTitle className="text-base">前端处理示例</CardTitle>
              <CardDescription>
                处理 Test Case #{scenario.caseNumber} 的代码示例
              </CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="overflow-x-auto rounded-lg border border-border bg-card p-4 font-mono text-sm leading-relaxed">
                <code>{`// 处理 3DS 验证结果 - Test Case ${scenario.caseNumber}
function handle3DSResult(response) {
  const authResult = response.payment_source?.card?.authentication_result;
  
  if (!authResult) {
    console.log('No authentication result');
    return handleNoAuthResult(response);
  }
  
  const { liability_shift, three_d_secure } = authResult;
  const enrollment_status = three_d_secure?.enrollment_status;
  const authentication_status = three_d_secure?.authentication_status;
  
  // Case ${scenario.caseNumber}: ${scenario.name}
  // liability_shift: ${scenario.liabilityShift}
  // enrollment_status: ${scenario.enrollmentStatus}
  // authentication_status: ${scenario.authenticationStatus ?? 'N/A'}
  
  ${scenario.liabilityShift === 'POSSIBLE' 
    ? `if (liability_shift === 'POSSIBLE') {
    // 责任转移可能，可以安全继续
    return proceedWithCapture(response.id);
  }`
    : scenario.authenticationStatus === 'N' || scenario.authenticationStatus === 'R'
    ? `if (authentication_status === '${scenario.authenticationStatus}') {
    // 验证失败/被拒，建议拒绝交易
    return rejectTransaction('3DS authentication ${scenario.authenticationStatus === 'N' ? 'failed' : 'rejected'}');
  }`
    : scenario.authenticationStatus === 'U'
    ? `if (authentication_status === 'U') {
    // 验证不可用，评估风险后决定
    return evaluateRiskAndDecide(response);
  }`
    : scenario.enrollmentStatus === 'U' && !scenario.authenticationStatus
    ? `if (enrollment_status === 'U' && !authentication_status) {
    // 查找时不可用，无责任转移
    // 商户承担风险，根据策略决定
    return proceedWithRisk(response);
  }`
    : `// 根据具体情况处理
  return handleSpecificCase(response);`
  }
}`}</code>
              </pre>
            </CardContent>
          </Card>
        </div>
      </div>
    </TooltipProvider>
  )
}
