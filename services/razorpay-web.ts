import type { CheckoutPaymentDetails } from '@/services/commerce';

export interface RazorpayWebOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  order_id: string;
  prefill?: { name?: string; email?: string; contact?: string };
  theme?: { color?: string };
  handler: (payment: CheckoutPaymentDetails) => void;
  modal?: { ondismiss?: () => void };
}

export interface RazorpayWebInstance {
  open(): void;
  on(event: 'payment.failed', handler: (response: { error?: { description?: string } }) => void): void;
}

type RazorpayWebConstructor = new (options: RazorpayWebOptions) => RazorpayWebInstance;

declare global {
  interface Window {
    Razorpay?: RazorpayWebConstructor;
  }
}

const CHECKOUT_SCRIPT_URL = 'https://checkout.razorpay.com/v1/checkout.js';
let checkoutScriptPromise: Promise<void> | null = null;

export async function loadRazorpayCheckout(): Promise<RazorpayWebConstructor> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    throw new Error('Razorpay Checkout is available only in a browser.');
  }
  if (window.Razorpay) return window.Razorpay;

  if (!checkoutScriptPromise) {
    checkoutScriptPromise = new Promise<void>((resolve, reject) => {
      const script = document.createElement('script');
      script.src = CHECKOUT_SCRIPT_URL;
      script.async = true;
      script.onload = () => {
        if (window.Razorpay) resolve();
        else reject(new Error('Razorpay Checkout did not initialize.'));
      };
      script.onerror = () => reject(new Error('Unable to load Razorpay Checkout.'));
      document.head.appendChild(script);
    }).catch(error => {
      checkoutScriptPromise = null;
      throw error;
    });
  }

  await checkoutScriptPromise;
  if (!window.Razorpay) throw new Error('Razorpay Checkout did not initialize.');
  return window.Razorpay;
}
