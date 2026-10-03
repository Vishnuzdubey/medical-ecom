declare module 'react-native-razorpay' {
  export interface RazorpayOptions {
    key: string;
    amount: string;
    currency: string;
    name: string;
    order_id: string;
    prefill?: { name?: string; email?: string; contact?: string };
    theme?: { color?: string };
  }

  export interface RazorpayPaymentResult {
    razorpay_payment_id: string;
    razorpay_order_id: string;
    razorpay_signature: string;
  }

  const RazorpayCheckout: {
    open(options: RazorpayOptions): Promise<RazorpayPaymentResult>;
  };

  export default RazorpayCheckout;
}