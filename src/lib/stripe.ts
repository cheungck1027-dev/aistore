import Stripe from 'stripe'

// Server-side Stripe instance
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
  typescript: true,
})

export const PLATFORM_COMMISSION = parseFloat(process.env.PLATFORM_COMMISSION_RATE || '0.10')

/**
 * 建立一次性購買 Checkout Session
 */
export async function createCheckoutSession({
  toolId,
  toolTitle,
  priceAmount,
  buyerId,
  buyerEmail,
  successUrl,
  cancelUrl,
}: {
  toolId: string
  toolTitle: string
  priceAmount: number          // 港幣（元）
  buyerId: string
  buyerEmail: string
  successUrl: string
  cancelUrl: string
}) {
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    customer_email: buyerEmail,
    line_items: [{
      price_data: {
        currency: 'hkd',
        product_data: {
          name: toolTitle,
          metadata: { toolId },
        },
        unit_amount: Math.round(priceAmount * 100), // 轉成分
      },
      quantity: 1,
    }],
    metadata: { toolId, buyerId },
    success_url: successUrl,
    cancel_url: cancelUrl,
    payment_intent_data: {
      metadata: { toolId, buyerId },
    },
  })
  return session
}

/**
 * 建立訂閱 Checkout Session
 */
export async function createSubscriptionSession({
  priceId,
  toolId,
  buyerId,
  buyerEmail,
  successUrl,
  cancelUrl,
}: {
  priceId: string
  toolId: string
  buyerId: string
  buyerEmail: string
  successUrl: string
  cancelUrl: string
}) {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    customer_email: buyerEmail,
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { toolId, buyerId },
    success_url: successUrl,
    cancel_url: cancelUrl,
  })
  return session
}

/**
 * 驗證 Stripe Webhook 簽名
 */
export function constructWebhookEvent(payload: string, sig: string) {
  return stripe.webhooks.constructEvent(
    payload,
    sig,
    process.env.STRIPE_WEBHOOK_SECRET!
  )
}
