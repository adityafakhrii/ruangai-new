import type { OrderStatus } from "@/types/database";

export type SimulatedPaymentMethod =
  | "qris"
  | "va_bca"
  | "va_mandiri"
  | "va_bni"
  | "ewallet_gopay";

export interface CheckoutSessionInput {
  orderId: string;
  invoiceNumber: string;
  amount: number;
  method: SimulatedPaymentMethod;
}

export interface CheckoutSessionResult {
  provider: string;
  providerReference: string;
  checkoutUrl: string;
  isSimulated: boolean;
}

export interface PaymentConfirmationResult {
  orderId: string;
  status: Extract<OrderStatus, "paid" | "failed" | "expired">;
  providerReference: string;
  processedAt: string;
}

/**
 * PaymentProvider abstraction allows swapping SimulatedPaymentProvider (MVP)
 * with MidtransProvider or XenditProvider in Phase 2 without changing UI or DB schema.
 */
export interface PaymentProvider {
  readonly name: string;
  readonly isSimulated: boolean;
  createCheckoutSession(input: CheckoutSessionInput): Promise<CheckoutSessionResult>;
  confirmOutcome(
    orderId: string,
    outcome: Extract<OrderStatus, "paid" | "failed" | "expired">,
  ): Promise<PaymentConfirmationResult>;
}

export class SimulatedPaymentProvider implements PaymentProvider {
  readonly name = "simulated";
  readonly isSimulated = true;

  async createCheckoutSession(
    input: CheckoutSessionInput,
  ): Promise<CheckoutSessionResult> {
    return {
      provider: this.name,
      providerReference: `SIM-${input.invoiceNumber}`,
      checkoutUrl: `/checkout/${input.orderId}`,
      isSimulated: true,
    };
  }

  async confirmOutcome(
    orderId: string,
    outcome: Extract<OrderStatus, "paid" | "failed" | "expired">,
  ): Promise<PaymentConfirmationResult> {
    return {
      orderId,
      status: outcome,
      providerReference: `SIM-TXN-${orderId.slice(0, 8).toUpperCase()}`,
      processedAt: new Date().toISOString(),
    };
  }
}

export function getPaymentProvider(): PaymentProvider {
  return new SimulatedPaymentProvider();
}
