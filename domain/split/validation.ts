import { z } from "zod";
import { PaymentMode, PayoutMethod, SourceType } from "@/domain/split/types";

export const sourceTypeSchema = z.enum([
  SourceType.TRANSACTION,
  SourceType.MANUAL,
  SourceType.RECEIPT,
]);

export const payoutMethodSchema = z.enum([
  PayoutMethod.CHECKING,
  PayoutMethod.SAVINGS,
  PayoutMethod.INVEST,
  PayoutMethod.CRYPTO,
  PayoutMethod.CREDIT_PAYOFF,
]);

export const futurePaymentModeSchema = z.enum([
  PaymentMode.AUTO_FUTURE,
  PaymentMode.MANUAL_FUTURE,
]);
