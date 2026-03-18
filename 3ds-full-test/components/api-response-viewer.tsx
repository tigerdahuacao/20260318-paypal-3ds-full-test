'use client'

import { useState, useEffect } from 'react'
import { Copy, Check, Play, Loader2, CreditCard, Calendar, Lock, ExternalLink, Search, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import type { ThreeDSScenario } from '@/utils/scenarios'
import { usePayPalStore } from '@/store/paypal-store'

interface ApiResponseViewerProps {
  scenario: ThreeDSScenario
}

function CodeBlock({
  code,
  language,
  title,
}: {
  code: string
  language: string
  title: string
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    toast.success('已复制到剪贴板')
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="relative">
      <div className="flex items-center justify-between rounded-t-lg border border-b-0 border-border bg-muted px-4 py-2">
        <span className="text-xs font-medium text-muted-foreground">{title}</span>
        <Button
          variant="ghost"
          size="sm"
          onClick={handleCopy}
          className="h-7 gap-1.5 text-xs"
        >
          {copied ? (
            <Check className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          ) : (
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {copied ? '已复制' : '复制'}
        </Button>
      </div>
      <pre
        className={cn(
          'max-h-[400px] overflow-auto rounded-b-lg border border-border bg-card p-4',
          'text-sm leading-relaxed text-foreground',
          'font-mono'
        )}
      >
        <code className={`language-${language}`}>{code}</code>
      </pre>
    </div>
  )
}

export function ApiResponseViewer({ scenario }: ApiResponseViewerProps) {
  const { clientId, secretKey, apiConfig, testCards, setTestCard } = usePayPalStore()
  
  // Create Order State
  const [isLoading, setIsLoading] = useState(false)
  const [request, setRequest] = useState<Record<string, unknown> | null>(null)
  const [response, setResponse] = useState<Record<string, unknown> | null>(null)
  const [duration, setDuration] = useState<number | null>(null)
  const [statusCode, setStatusCode] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [orderId, setOrderId] = useState<string | null>(null)
  const [approveUrl, setApproveUrl] = useState<string | null>(null)

  // Get Order State
  const [isGetOrderLoading, setIsGetOrderLoading] = useState(false)
  const [getOrderRequest, setGetOrderRequest] = useState<Record<string, unknown> | null>(null)
  const [getOrderResponse, setGetOrderResponse] = useState<Record<string, unknown> | null>(null)
  const [getOrderDuration, setGetOrderDuration] = useState<number | null>(null)
  const [getOrderStatusCode, setGetOrderStatusCode] = useState<number | null>(null)
  const [getOrderError, setGetOrderError] = useState<string | null>(null)
  const [threeDSResult, setThreeDSResult] = useState<{
    liabilityShift: string
    enrollmentStatus: string
    authenticationStatus: string
  } | null>(null)

  // 当前场景的测试卡
  const currentCard = testCards[scenario.status] || { cardNumber: '', expiry: '2028-12', cvv: '123' }
  const [cardNumber, setCardNumber] = useState(currentCard.cardNumber)
  const [expiry, setExpiry] = useState(currentCard.expiry)
  const [cvv, setCvv] = useState(currentCard.cvv)

  // 当场景变化时更新卡号
  useEffect(() => {
    const card = testCards[scenario.status]
    if (card) {
      setCardNumber(card.cardNumber)
      setExpiry(card.expiry)
      setCvv(card.cvv)
    }
    // Reset states when scenario changes
    setOrderId(null)
    setApproveUrl(null)
    setRequest(null)
    setResponse(null)
    setGetOrderRequest(null)
    setGetOrderResponse(null)
    setThreeDSResult(null)
  }, [scenario.status, testCards])

  // 保存卡号到 store
  const handleSaveCard = () => {
    setTestCard(scenario.status, { cardNumber, expiry, cvv })
    toast.success('测试卡号已保存')
  }

  const handleCreateOrder = async () => {
    if (!cardNumber) {
      toast.error('请输入卡号')
      return
    }

    if (!clientId || !secretKey) {
      toast.error('请先在配置页面设置 Client ID 和 Secret Key')
      return
    }

    setIsLoading(true)
    setError(null)
    setOrderId(null)
    setApproveUrl(null)
    // Reset get order state
    setGetOrderRequest(null)
    setGetOrderResponse(null)
    setThreeDSResult(null)

    try {
      const res = await fetch('/api/paypal/create-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientId,
          secretKey,
          baseUrl: apiConfig.baseUrl,
          cardNumber,
          expiry,
          cvv,
          cardholderName: 'Test User',
          amount: '100.00',
          currency: 'USD',
        }),
      })

      const data = await res.json()

      setRequest(data.request || null)
      setDuration(data.duration || null)
      setStatusCode(data.statusCode || res.status)

      if (data.success) {
        setResponse(data.response)
        setError(null)
        
        // Extract order ID
        const newOrderId = data.response?.id
        if (newOrderId) {
          setOrderId(newOrderId)
        }

        // Extract approve URL
        const approveLink = data.response?.links?.find(
          (link: { rel: string; href: string }) => link.rel === 'payer-action'
        )
        if (approveLink) {
          setApproveUrl(approveLink.href)
        }

        toast.success('Create Order 成功', {
          description: `Order ID: ${newOrderId}`,
        })
      } else {
        setResponse(data.error || data)
        setError(typeof data.error === 'string' ? data.error : null)
        toast.error('API 请求失败', {
          description: `状态码: ${data.statusCode || res.status}`,
        })
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误'
      setError(errorMessage)
      toast.error('请求失败', { description: errorMessage })
    } finally {
      setIsLoading(false)
    }
  }

  const handleGetOrder = async () => {
    if (!orderId) {
      toast.error('请先执行 Create Order')
      return
    }

    if (!clientId || !secretKey) {
      toast.error('请先在配置页面设置 Client ID 和 Secret Key')
      return
    }

    setIsGetOrderLoading(true)
    setGetOrderError(null)

    try {
      const res = await fetch('/api/paypal/get-order', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          clientId,
          secretKey,
          baseUrl: apiConfig.baseUrl,
          orderId,
        }),
      })

      const data = await res.json()

      setGetOrderRequest(data.request || null)
      setGetOrderDuration(data.duration || null)
      setGetOrderStatusCode(data.statusCode || res.status)

      if (data.success) {
        setGetOrderResponse(data.response)
        setGetOrderError(null)
        setThreeDSResult(data.threeDSResult || null)

        toast.success('Get Order 成功', {
          description: data.threeDSResult 
            ? `3DS Status: ${data.threeDSResult.authenticationStatus}` 
            : 'Order 详情已获取',
        })
      } else {
        setGetOrderResponse(data.error || data)
        setGetOrderError(typeof data.error === 'string' ? data.error : null)
        toast.error('获取订单失败', {
          description: `状态码: ${data.statusCode || res.status}`,
        })
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '未知错误'
      setGetOrderError(errorMessage)
      toast.error('请求失败', { description: errorMessage })
    } finally {
      setIsGetOrderLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* Step 1: Create Order */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
              1
            </span>
            <div>
              <CardTitle className="text-base">Create Order</CardTitle>
              <CardDescription className="mt-1">
                创建包含 3DS 验证的支付订单
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 卡号输入区域 */}
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <h4 className="mb-4 text-sm font-medium">测试卡信息</h4>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <Label htmlFor="cardNumber" className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <CreditCard className="h-3.5 w-3.5" />
                  卡号
                </Label>
                <Input
                  id="cardNumber"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value.replace(/\s/g, ''))}
                  placeholder="输入 16 位测试卡号"
                  className="font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label htmlFor="expiry" className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Calendar className="h-3.5 w-3.5" />
                    有效期
                  </Label>
                  <Input
                    id="expiry"
                    value={expiry}
                    onChange={(e) => setExpiry(e.target.value)}
                    placeholder="YYYY-MM"
                    className="font-mono"
                  />
                </div>
                <div>
                  <Label htmlFor="cvv" className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                    <Lock className="h-3.5 w-3.5" />
                    CVV
                  </Label>
                  <Input
                    id="cvv"
                    value={cvv}
                    onChange={(e) => setCvv(e.target.value)}
                    placeholder="123"
                    className="font-mono"
                    maxLength={4}
                  />
                </div>
              </div>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" size="sm" onClick={handleSaveCard}>
                保存此卡号
              </Button>
              <Button onClick={handleCreateOrder} disabled={isLoading} size="sm">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Play className="mr-2 h-4 w-4" aria-hidden="true" />
                )}
                Create Order
              </Button>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              此场景推荐使用的测试卡号已预填充。有效期和 CVV 可使用任意未来日期和 3 位数字。
            </p>
          </div>

          {/* Create Order 响应区域 */}
          {!request && !response ? (
            <div className="flex min-h-[100px] items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
              <p className="text-sm text-muted-foreground">
                填写卡号信息后点击「Create Order」开始测试
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {duration !== null && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span>耗时:</span>
                    <span className="font-medium text-foreground">{duration}ms</span>
                  </div>
                )}
                {statusCode !== null && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span>状态码:</span>
                    <span className={cn(
                      'font-medium',
                      statusCode >= 200 && statusCode < 300 ? 'text-primary' : 'text-destructive'
                    )}>
                      {statusCode}
                    </span>
                  </div>
                )}
                {orderId && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span>Order ID:</span>
                    <code className="font-mono text-xs text-foreground bg-muted px-2 py-0.5 rounded">
                      {orderId}
                    </code>
                  </div>
                )}
              </div>

              {error && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                  {error}
                </div>
              )}

              {/* Approve URL */}
              {approveUrl && (
                <div className="rounded-lg border border-amber-500/50 bg-amber-500/10 p-4">
                  <div className="flex items-start gap-3">
                    <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                    <div className="flex-1 space-y-2">
                      <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                        需要买家批准 (Buyer Approval)
                      </p>
                      <p className="text-xs text-amber-600 dark:text-amber-400">
                        3DS 验证需要买家在 PayPal 页面完成批准流程。请点击下方链接完成验证，然后返回此页面执行 Get Order 获取验证结果。
                      </p>
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-2 border-amber-500/50 text-amber-700 hover:bg-amber-500/10 dark:text-amber-300"
                        onClick={() => window.open(approveUrl, '_blank')}
                      >
                        <ExternalLink className="mr-2 h-4 w-4" />
                        打开 PayPal 批准页面
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              <Tabs defaultValue="response" className="w-full">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="response">响应</TabsTrigger>
                  <TabsTrigger value="request">请求</TabsTrigger>
                </TabsList>

                <TabsContent value="response" className="mt-4">
                  {response && (
                    <CodeBlock
                      code={JSON.stringify(response, null, 2)}
                      language="json"
                      title="Create Order Response (JSON)"
                    />
                  )}
                </TabsContent>

                <TabsContent value="request" className="mt-4">
                  {request && (
                    <CodeBlock
                      code={JSON.stringify(request, null, 2)}
                      language="json"
                      title="Create Order Request (JSON)"
                    />
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Step 2: Get Order */}
      <Card className={cn(!orderId && 'opacity-50 pointer-events-none')}>
        <CardHeader>
          <div className="flex items-center gap-2">
            <span className={cn(
              'flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold',
              orderId 
                ? 'bg-primary text-primary-foreground' 
                : 'bg-muted text-muted-foreground'
            )}>
              2
            </span>
            <div>
              <CardTitle className="text-base">Get Order Details</CardTitle>
              <CardDescription className="mt-1">
                {orderId 
                  ? '获取订单详情及 3DS 验证结果'
                  : '请先执行 Create Order'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Get Order 操作区域 */}
          <div className="rounded-lg border border-border bg-muted/30 p-4">
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex-1 min-w-[200px]">
                <Label htmlFor="getOrderId" className="mb-2 flex items-center gap-2 text-xs text-muted-foreground">
                  <Search className="h-3.5 w-3.5" />
                  Order ID
                </Label>
                <Input
                  id="getOrderId"
                  value={orderId || ''}
                  readOnly
                  placeholder="从 Create Order 自动获取"
                  className="font-mono bg-background"
                />
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={handleGetOrder} 
                  disabled={isGetOrderLoading || !orderId} 
                  size="sm"
                  className="mt-6"
                >
                  {isGetOrderLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Search className="mr-2 h-4 w-4" aria-hidden="true" />
                  )}
                  Get Order
                </Button>
              </div>
            </div>
            <p className="mt-3 text-xs text-muted-foreground">
              在买家完成 PayPal 批准流程后，点击「Get Order」获取 3DS 验证结果。
            </p>
          </div>

          {/* 3DS Result */}
          {threeDSResult && (
            <div className="rounded-lg border border-primary/50 bg-primary/10 p-4">
              <h4 className="mb-3 text-sm font-medium text-foreground">3DS 验证结果</h4>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="rounded-md bg-background p-3">
                  <p className="text-xs text-muted-foreground">Liability Shift</p>
                  <p className={cn(
                    'mt-1 font-mono text-sm font-medium',
                    threeDSResult.liabilityShift === 'POSSIBLE' ? 'text-primary' : 'text-destructive'
                  )}>
                    {threeDSResult.liabilityShift || 'N/A'}
                  </p>
                </div>
                <div className="rounded-md bg-background p-3">
                  <p className="text-xs text-muted-foreground">Enrollment Status</p>
                  <p className="mt-1 font-mono text-sm font-medium text-foreground">
                    {threeDSResult.enrollmentStatus || 'N/A'}
                  </p>
                </div>
                <div className="rounded-md bg-background p-3">
                  <p className="text-xs text-muted-foreground">Authentication Status</p>
                  <p className={cn(
                    'mt-1 font-mono text-sm font-medium',
                    threeDSResult.authenticationStatus === 'Y' ? 'text-primary' : 
                    threeDSResult.authenticationStatus === 'N' ? 'text-destructive' : 
                    'text-foreground'
                  )}>
                    {threeDSResult.authenticationStatus || 'N/A'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Get Order 响应区域 */}
          {!getOrderRequest && !getOrderResponse ? (
            <div className="flex min-h-[100px] items-center justify-center rounded-lg border border-dashed border-border bg-muted/30">
              <p className="text-sm text-muted-foreground">
                {orderId ? '点击「Get Order」获取订单详情' : '请先执行 Create Order'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-4 text-sm">
                {getOrderDuration !== null && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span>耗时:</span>
                    <span className="font-medium text-foreground">{getOrderDuration}ms</span>
                  </div>
                )}
                {getOrderStatusCode !== null && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <span>状态码:</span>
                    <span className={cn(
                      'font-medium',
                      getOrderStatusCode >= 200 && getOrderStatusCode < 300 ? 'text-primary' : 'text-destructive'
                    )}>
                      {getOrderStatusCode}
                    </span>
                  </div>
                )}
              </div>

              {getOrderError && (
                <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-sm text-destructive">
                  {getOrderError}
                </div>
              )}

              <Tabs defaultValue="response" className="w-full">
                <TabsList className="w-full justify-start">
                  <TabsTrigger value="response">响应</TabsTrigger>
                  <TabsTrigger value="request">请求</TabsTrigger>
                </TabsList>

                <TabsContent value="response" className="mt-4">
                  {getOrderResponse && (
                    <CodeBlock
                      code={JSON.stringify(getOrderResponse, null, 2)}
                      language="json"
                      title="Get Order Response (JSON)"
                    />
                  )}
                </TabsContent>

                <TabsContent value="request" className="mt-4">
                  {getOrderRequest && (
                    <CodeBlock
                      code={JSON.stringify(getOrderRequest, null, 2)}
                      language="json"
                      title="Get Order Request (JSON)"
                    />
                  )}
                </TabsContent>
              </Tabs>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
