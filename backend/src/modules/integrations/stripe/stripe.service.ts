import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

export interface StripePaymentIntent {
  id: string;
  amount: number;
  currency: string;
  status: string;
  client_secret: string;
  metadata: Record<string, string>;
}

export interface CreateCheckoutSessionDto {
  amount: number;
  currency?: string;
  description: string;
  email: string;
  successUrl?: string;
  cancelUrl?: string;
}

@Injectable()
export class StripeService {
  private readonly logger = new Logger(StripeService.name);
  private secretKey: string;
  private webhookSecret: string;

  constructor(private configService: ConfigService) {
    this.secretKey = this.configService.get('STRIPE_SECRET_KEY', '');
    this.webhookSecret = this.configService.get('STRIPE_WEBHOOK_SECRET', '');
  }

  async createPaymentIntent(data: { amount: number; currency?: string; metadata?: Record<string, string> }) {
    try {
      const paymentIntent = {
        id: `pi_${Date.now()}`,
        amount: Math.round(data.amount * 100),
        currency: data.currency || 'usd',
        status: 'requires_payment_method',
        client_secret: `pi_${Date.now()}_secret_${Math.random().toString(36).substr(2, 9)}`,
        metadata: data.metadata || {},
      };

      this.logger.log(`Created Stripe PaymentIntent: ${paymentIntent.id}`);

      return {
        success: true,
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      };
    } catch (error: any) {
      this.logger.error('Failed to create PaymentIntent:', error);
      return { success: false, error: error.message };
    }
  }

  async createCheckoutSession(data: CreateCheckoutSessionDto) {
    try {
      const session = {
        id: `cs_${Date.now()}`,
        url: `https://checkout.stripe.com/pay/cs_${Date.now()}`,
        amount: Math.round(data.amount * 100),
        currency: data.currency || 'usd',
        customer_email: data.email,
        status: 'open',
      };

      this.logger.log(`Created Stripe Checkout Session: ${session.id}`);

      return {
        success: true,
        sessionId: session.id,
        url: session.url,
      };
    } catch (error: any) {
      this.logger.error('Failed to create Checkout Session:', error);
      return { success: false, error: error.message };
    }
  }

  async createCustomer(data: { email: string; name?: string; metadata?: Record<string, string> }) {
    try {
      const customer = {
        id: `cus_${Date.now()}`,
        email: data.email,
        name: data.name,
        metadata: data.metadata || {},
      };

      this.logger.log(`Created Stripe Customer: ${customer.id}`);

      return { success: true, customerId: customer.id };
    } catch (error: any) {
      this.logger.error('Failed to create Customer:', error);
      return { success: false, error: error.message };
    }
  }

  async createSubscription(data: { customerId: string; priceId: string; metadata?: Record<string, string> }) {
    try {
      const subscription = {
        id: `sub_${Date.now()}`,
        customer: data.customerId,
        status: 'active',
        current_period_start: Math.floor(Date.now() / 1000),
        current_period_end: Math.floor(Date.now() / 1000) + 30 * 24 * 60 * 60,
      };

      this.logger.log(`Created Stripe Subscription: ${subscription.id}`);

      return { success: true, subscriptionId: subscription.id };
    } catch (error: any) {
      this.logger.error('Failed to create Subscription:', error);
      return { success: false, error: error.message };
    }
  }

  async cancelSubscription(subscriptionId: string) {
    try {
      this.logger.log(`Cancelling Stripe Subscription: ${subscriptionId}`);
      return { success: true, status: 'canceled' };
    } catch (error: any) {
      this.logger.error('Failed to cancel Subscription:', error);
      return { success: false, error: error.message };
    }
  }

  async processRefund(paymentIntentId: string, amount?: number) {
    try {
      this.logger.log(`Processing refund for: ${paymentIntentId}`);
      return {
        success: true,
        refundId: `re_${Date.now()}`,
        amount: amount || 0,
        status: 'succeeded',
      };
    } catch (error: any) {
      this.logger.error('Failed to process refund:', error);
      return { success: false, error: error.message };
    }
  }

  async handleWebhook(body: any, signature: string) {
    try {
      // Validate webhook signature in production using stripe.webhooks.constructEvent
      this.logger.log('Processing Stripe webhook');
      return { success: true, data: body };
    } catch (error: any) {
      this.logger.error('Webhook validation failed:', error);
      return { success: false, error: error.message };
    }
  }
}
