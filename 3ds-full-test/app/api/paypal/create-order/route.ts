import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge';

interface CreateOrderRequest {
  clientId: string
  secretKey: string
  baseUrl: string
  cardNumber: string
  expiry: string
  cvv: string
  cardholderName?: string
  amount?: string
  currency?: string
}

interface PayPalTokenResponse {
  access_token: string
  token_type: string
  expires_in: number
}

async function getAccessToken(
  clientId: string,
  secretKey: string,
  baseUrl: string
): Promise<string> {
  const auth = btoa(`${clientId}:${secretKey}`)

  const response = await fetch(`${baseUrl}/v1/oauth2/token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${auth}`,
    },
    body: 'grant_type=client_credentials',
  })

  if (!response.ok) {
    const error = await response.text()
    throw new Error(`Failed to get access token: ${error}`)
  }

  const data: PayPalTokenResponse = await response.json()
  return data.access_token
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    const body: CreateOrderRequest = await request.json()

    const {
      clientId,
      secretKey,
      baseUrl = 'https://api-m.sandbox.paypal.com',
      cardNumber,
      expiry,
      cvv,
      cardholderName = 'Test User',
      amount = '100.00',
      currency = 'USD',
    } = body

    if (!clientId || !secretKey) {
      return NextResponse.json(
        { error: 'Missing clientId or secretKey' },
        { status: 400 }
      )
    }

    if (!cardNumber || !expiry || !cvv) {
      return NextResponse.json(
        { error: 'Missing card details (cardNumber, expiry, cvv)' },
        { status: 400 }
      )
    }

    // 获取 access token
    const accessToken = await getAccessToken(clientId, secretKey, baseUrl)

    // 创建订单请求体
    const orderRequest = {
      intent: 'CAPTURE',
      purchase_units: [
        {
          reference_id: `3DS_TEST_${Date.now()}`,
          amount: {
            currency_code: currency,
            value: amount,
          },
        },
      ],
      payment_source: {
        card: {
          number: cardNumber,
          expiry: expiry,
          security_code: cvv,
          name: cardholderName,
          billing_address: {
            address_line_1: '123 Test Street',
            admin_area_2: 'San Jose',
            admin_area_1: 'CA',
            postal_code: '95131',
            country_code: 'US',
          },
          attributes: {
            verification: {
              method: 'SCA_ALWAYS',
            },
          },
        },
      },
    }

    // 调用 PayPal Create Order API
    const orderResponse = await fetch(`${baseUrl}/v2/checkout/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
        'PayPal-Request-Id': `req-${Date.now()}-${Math.random().toString(36).substring(7)}`,
      },
      body: JSON.stringify(orderRequest),
    })

    const orderData = await orderResponse.json()
    const duration = Date.now() - startTime

    if (!orderResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          error: orderData,
          request: orderRequest,
          duration,
          statusCode: orderResponse.status,
        },
        { status: orderResponse.status }
      )
    }

    return NextResponse.json({
      success: true,
      response: orderData,
      request: orderRequest,
      duration,
      statusCode: orderResponse.status,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        duration,
      },
      { status: 500 }
    )
  }
}
