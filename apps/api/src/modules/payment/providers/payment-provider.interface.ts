export interface PaymentProvider {
  createCheckoutSession(params: {
    userId: string;
    planId: string;
    amount: number;
    currency: string;
    invoiceId: string;
  }): Promise<{ checkoutUrl: string; transactionId: string }>;
}
