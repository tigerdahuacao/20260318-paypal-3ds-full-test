import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'edge';

interface GetOrderRequest {
  clientId: string
  secretKey: string
  baseUrl: string
  orderId: string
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

  const data = await response.json()
  return data.access_token
}

export async function POST(request: NextRequest) {
  const startTime = Date.now()

  try {
    const body: GetOrderRequest = await request.json()
    const { clientId, secretKey, baseUrl, orderId } = body

    // Validate required fields
    if (!clientId || !secretKey || !orderId) {
      return NextResponse.json(
        {
          success: false,
          error: 'Missing required fields: clientId, secretKey, orderId',
          statusCode: 400,
          duration: Date.now() - startTime,
        },
        { status: 400 }
      )
    }

    const apiBaseUrl = baseUrl || 'https://api-m.sandbox.paypal.com'

    // Get access token
    const accessToken = await getAccessToken(clientId, secretKey, apiBaseUrl)

    // Build request details for logging
    const requestDetails = {
      method: 'GET',
      url: `${apiBaseUrl}/v2/checkout/orders/${orderId}`,
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer [REDACTED]',
      },
    }

    // Get order details
    const orderResponse = await fetch(
      `${apiBaseUrl}/v2/checkout/orders/${orderId}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
      }
    )

    const duration = Date.now() - startTime
    const responseData = await orderResponse.json()

    if (!orderResponse.ok) {
      return NextResponse.json(
        {
          success: false,
          error: responseData,
          statusCode: orderResponse.status,
          duration,
          request: requestDetails,
        },
        { status: 200 }
      )
    }

    // Extract 3DS authentication result
    const paymentSource = responseData.payment_source?.card
    const authenticationResult = paymentSource?.authentication_result
    const threeDSResult = authenticationResult
      ? {
          liabilityShift: authenticationResult.liability_shift,
          enrollmentStatus: authenticationResult.three_d_secure?.enrollment_status,
          authenticationStatus: authenticationResult.three_d_secure?.authentication_status,
        }
      : null

    return NextResponse.json({
      success: true,
      response: responseData,
      threeDSResult,
      statusCode: orderResponse.status,
      duration,
      request: requestDetails,
    })
  } catch (error) {
    const duration = Date.now() - startTime
    const errorMessage = error instanceof Error ? error.message : 'Unknown error'

    return NextResponse.json(
      {
        success: false,
        error: errorMessage,
        statusCode: 500,
        duration,
      },
      { status: 200 }
    )
  }
}
