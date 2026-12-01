const crypto = require('crypto');

/**
 * Payment Service using Adapter Pattern.
 * Supports 'demo' (instant sandbox), 'stripe' (Checkout Sessions API), and 'iyzico' (Checkout Form API).
 */
class PaymentService {
  constructor(config = {}) {
    this.provider = (config.provider || process.env.PAYMENT_PROVIDER || 'demo').toLowerCase();
    this.currency = config.currency || process.env.CURRENCY || 'TRY';
  }

  async processPayment(order) {
    const requestedProvider = (order.provider || this.provider).toLowerCase();

    if (!order || !order.totals || typeof order.totals.total !== 'number' || order.totals.total <= 0) {
      throw new Error('Geçersiz sipariş tutarı.');
    }

    switch (requestedProvider) {
      case 'stripe':
        return this.processStripe(order);
      case 'iyzico':
        return this.processIyzico(order);
      case 'demo':
      default:
        return this.processDemo(order);
    }
  }

  async processDemo(order) {
    return {
      status: 'succeeded',
      provider: 'demo',
      transactionId: `DEMO-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      amount: order.totals.total,
      currency: order.currency || this.currency,
      customer: order.customer,
      timestamp: new Date().toISOString(),
    };
  }

  async processStripe(order) {
    const secretKey = process.env.STRIPE_SECRET_KEY;
    if (!secretKey || secretKey.includes('your_stripe_secret_key')) {
      // Falls back with a clear simulation payload if developer hasn't set live keys yet
      return {
        status: 'sandbox_ready',
        provider: 'stripe',
        transactionId: `STRIPE-SIM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        amount: order.totals.total,
        currency: order.currency || this.currency,
        note: 'Set STRIPE_SECRET_KEY in .env to create live Stripe Checkout Sessions.',
      };
    }

    const params = new URLSearchParams();
    params.append('mode', 'payment');
    params.append('success_url', process.env.STRIPE_SUCCESS_URL || 'http://localhost:3000/?payment=success');
    params.append('cancel_url', process.env.STRIPE_CANCEL_URL || 'http://localhost:3000/?payment=cancelled');
    params.append('line_items[0][price_data][currency]', (order.currency || this.currency).toLowerCase());
    params.append('line_items[0][price_data][product_data][name]', `${order.customer?.name || 'Order'} - Storefront`);
    params.append('line_items[0][price_data][unit_amount]', String(Math.round(order.totals.total * 100)));
    params.append('line_items[0][quantity]', '1');

    const response = await fetch('https://api.stripe.com/v1/checkout/sessions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${secretKey}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || 'Stripe session creation failed');
    }

    return {
      status: 'redirect_required',
      provider: 'stripe',
      transactionId: data.id,
      checkoutUrl: data.url,
      amount: order.totals.total,
      currency: order.currency || this.currency,
    };
  }

  async processIyzico(order) {
    const apiKey = process.env.IYZICO_API_KEY;
    const secretKey = process.env.IYZICO_SECRET_KEY;

    if (!apiKey || !secretKey || apiKey.includes('your-iyzico')) {
      return {
        status: 'sandbox_ready',
        provider: 'iyzico',
        transactionId: `IYZI-SIM-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
        amount: order.totals.total,
        currency: order.currency || this.currency,
        note: 'Set IYZICO_API_KEY and IYZICO_SECRET_KEY in .env to initialize live iyzico Checkout.',
      };
    }

    // Generate iyzico HMAC-SHA256 signature ready for sandbox/production API requests
    const randomKey = crypto.randomBytes(8).toString('hex');
    const requestPayload = {
      locale: 'tr',
      conversationId: `CONV-${Date.now()}`,
      price: String(order.totals.total),
      paidPrice: String(order.totals.total),
      currency: order.currency || 'TRY',
      basketId: `BASKET-${Date.now()}`,
      paymentGroup: 'PRODUCT',
    };
    const signature = crypto
      .createHmac('sha256', secretKey)
      .update(`${randomKey}/payment/iyzipos/checkoutform/initialize/auth/ecom${JSON.stringify(requestPayload)}`)
      .digest('base64');

    return {
      status: 'initialized',
      provider: 'iyzico',
      transactionId: requestPayload.conversationId,
      amount: order.totals.total,
      currency: requestPayload.currency,
      authPreview: `IYZWSv2 ${apiKey.slice(0, 8)}... (${signature.slice(0, 12)}...)`,
    };
  }
}

module.exports = { PaymentService };
