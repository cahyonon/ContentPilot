import { Injectable } from "@nestjs/common";
import { PaymentProvider } from "./payment-provider.interface";
import * as crypto from "crypto";

@Injectable()
export class MidtransProvider implements PaymentProvider {
  async createCheckoutSession(params: {
    userId: string;
    planId: string;
    amount: number;
    currency: string;
    invoiceId: string;
  }): Promise<{ checkoutUrl: string; transactionId: string }> {
    const txId = "mid_" + crypto.randomBytes(8).toString("hex");
    return {
      checkoutUrl: `https://mock.midtrans.com/snap/v2/vtweb/${txId}?invoice=${params.invoiceId}`,
      transactionId: txId,
    };
  }
}
