import type { PayoutMethod } from "@/domain/split/types";

export type SettlePaymentInput = {
  participantId: string;
  amountCents: number;
  payoutMethod: PayoutMethod;
};

export type PaymentResult = {
  ledgerTransactionId: string;
  success: true;
};

export type PaymentGateway = {
  settlePayment(input: SettlePaymentInput): Promise<PaymentResult>;
};

export function createMockPaymentGateway(): PaymentGateway {
  let counter = 0;
  return {
    async settlePayment() {
      counter += 1;
      return {
        success: true,
        ledgerTransactionId: `ledger_tx_${counter}_${Date.now()}`,
      };
    },
  };
}
