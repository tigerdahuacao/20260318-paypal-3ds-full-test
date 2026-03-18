'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Save, RefreshCw, HelpCircle, Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { usePayPalStore } from '@/store/paypal-store'

const configSchema = z.object({
  clientId: z.string().min(1, 'Client ID 不能为空').max(200, 'Client ID 过长'),
  secretKey: z.string().min(1, 'Secret Key 不能为空').max(200, 'Secret Key 过长'),
  baseUrl: z.string().url('请输入有效的 URL'),
  timeout: z.coerce.number().min(1000, '超时时间至少 1000ms').max(120000, '超时时间不能超过 120000ms'),
})

type ConfigFormValues = z.infer<typeof configSchema>

export function ConfigForm() {
  const { clientId, secretKey, apiConfig, setClientId, setSecretKey, setApiConfig, resetConfig } = usePayPalStore()
  const [mounted, setMounted] = useState(false)
  const [showSecret, setShowSecret] = useState(false)

  const form = useForm<ConfigFormValues>({
    resolver: zodResolver(configSchema),
    defaultValues: {
      clientId: '',
      secretKey: '',
      baseUrl: 'https://api-m.sandbox.paypal.com',
      timeout: 30000,
    },
  })

  useEffect(() => {
    setMounted(true)
    form.reset({
      clientId,
      secretKey,
      baseUrl: apiConfig.baseUrl,
      timeout: apiConfig.timeout,
    })
  }, [clientId, secretKey, apiConfig, form])

  const onSubmit = (data: ConfigFormValues) => {
    setClientId(data.clientId)
    setSecretKey(data.secretKey)
    setApiConfig({
      baseUrl: data.baseUrl,
      timeout: data.timeout,
    })
    toast.success('配置已保存', {
      description: '您的 PayPal 配置已成功保存到本地存储',
    })
  }

  const handleReset = () => {
    resetConfig()
    form.reset({
      clientId: 'Aa9Fj_yJs0Ylv2ZxdwWd-5ATa8vNqnn8ykMXksfwk5TRR0zvu1XoTZRhrAvI5YtnyaIJrFSanfQUq-9O',
      secretKey: 'ELMHpqnP61kMOWIiz0NF-xKTmBXehYcgl6fv5VVJOpe_Usm57VCnjosY0tD78dAVo2CXglhQ4GVJql87',
      baseUrl: 'https://api-m.sandbox.paypal.com',
      timeout: 30000,
    })
    toast.info('配置已重置', {
      description: '所有配置已恢复为默认值',
    })
  }

  if (!mounted) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>PayPal 配置</CardTitle>
          <CardDescription>加载中...</CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <CardTitle className="text-lg font-semibold">PayPal 配置</CardTitle>
          <CardDescription>
            配置您的 PayPal 开发者凭证和 API 设置（沙箱环境）
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="clientId">Client ID</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" aria-label="帮助" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>从 PayPal 开发者控制台获取的客户端 ID</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="clientId"
                placeholder="输入 PayPal Client ID"
                className="font-mono text-sm"
                {...form.register('clientId')}
                aria-describedby="clientId-error"
              />
              {form.formState.errors.clientId && (
                <p id="clientId-error" className="text-sm text-destructive">
                  {form.formState.errors.clientId.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="secretKey">Secret Key</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" aria-label="帮助" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>从 PayPal 开发者控制台获取的密钥（仅用于测试环境）</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <div className="relative">
                <Input
                  id="secretKey"
                  type={showSecret ? 'text' : 'password'}
                  placeholder="输入 PayPal Secret Key"
                  className="pr-10 font-mono text-sm"
                  {...form.register('secretKey')}
                  aria-describedby="secretKey-error"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                  onClick={() => setShowSecret(!showSecret)}
                  aria-label={showSecret ? '隐藏密钥' : '显示密钥'}
                >
                  {showSecret ? (
                    <EyeOff className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <Eye className="h-4 w-4 text-muted-foreground" />
                  )}
                </Button>
              </div>
              {form.formState.errors.secretKey && (
                <p id="secretKey-error" className="text-sm text-destructive">
                  {form.formState.errors.secretKey.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="baseUrl">API Base URL</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" aria-label="帮助" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>PayPal API 的基础 URL，沙箱环境或生产环境</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="baseUrl"
                placeholder="https://api-m.sandbox.paypal.com"
                className="font-mono text-sm"
                {...form.register('baseUrl')}
                aria-describedby="baseUrl-error"
              />
              {form.formState.errors.baseUrl && (
                <p id="baseUrl-error" className="text-sm text-destructive">
                  {form.formState.errors.baseUrl.message}
                </p>
              )}
              <p className="text-xs text-muted-foreground">
                沙箱: https://api-m.sandbox.paypal.com | 生产: https://api-m.paypal.com
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="timeout">超时时间 (ms)</Label>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <HelpCircle className="h-4 w-4 text-muted-foreground" aria-label="帮助" />
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>API 请求的最大等待时间（毫秒）</p>
                  </TooltipContent>
                </Tooltip>
              </div>
              <Input
                id="timeout"
                type="number"
                placeholder="30000"
                {...form.register('timeout')}
                aria-describedby="timeout-error"
              />
              {form.formState.errors.timeout && (
                <p id="timeout-error" className="text-sm text-destructive">
                  {form.formState.errors.timeout.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="submit" className="flex-1">
                <Save className="mr-2 h-4 w-4" aria-hidden="true" />
                保存配置
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleReset}
                className="flex-1"
              >
                <RefreshCw className="mr-2 h-4 w-4" aria-hidden="true" />
                重置为默认
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </TooltipProvider>
  )
}
