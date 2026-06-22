export interface RegionalBillingConfig {
  currency: "IDR" | "USD";
  gateways: string[];
  pricingMultiplier: number;
}

export class CountryResolverHelper {
  /**
   * Returns localized currency and payment gateways configuration
   */
  static getBillingConfig(country: string): RegionalBillingConfig {
    const isIndonesia = country.toLowerCase() === "indonesia" || country.toLowerCase() === "id";
    if (isIndonesia) {
      return {
        currency: "IDR",
        gateways: ["midtrans", "xendit"],
        pricingMultiplier: 15000 // Sample multiplier conversion rate
      };
    }
    return {
      currency: "USD",
      gateways: ["paddle", "lemon_squeezy"],
      pricingMultiplier: 1.0
    };
  }
}
