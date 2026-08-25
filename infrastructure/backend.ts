import { PrismaClient } from "@prisma/client";
import { createMockPaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import { createMockNotificationService } from "@/infrastructure/notifications/mock-notification-service";
import { createPrismaSplitRepository } from "@/repositories/prisma-split-repository";
import { prisma } from "@/repositories/prisma-split-repository";

export function createBackend() {
  const repo = createPrismaSplitRepository(prisma);
  const payments = createMockPaymentGateway();
  const notifications = createMockNotificationService();
  return { repo, payments, notifications, prisma };
}

export type Backend = ReturnType<typeof createBackend>;

export { prisma };
export type { PrismaClient };
