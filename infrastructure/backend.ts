import { PrismaClient } from "@prisma/client";
import { createMockPaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import { createMockNotificationService } from "@/infrastructure/notifications/mock-notification-service";
import { createPrismaSplitRepository } from "@/repositories/prisma-split-repository";
import { prisma } from "@/repositories/prisma-split-repository";
import { ensureDemoDatabase } from "@/infrastructure/ensure-demo-db";

export async function createBackend() {
  await ensureDemoDatabase(prisma);
  const repo = createPrismaSplitRepository(prisma);
  const payments = createMockPaymentGateway();
  const notifications = createMockNotificationService();
  return { repo, payments, notifications, prisma };
}

export type Backend = Awaited<ReturnType<typeof createBackend>>;

export { prisma };
export type { PrismaClient };
