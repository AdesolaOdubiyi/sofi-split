import { prisma } from "@/repositories/prisma-split-repository";
import { createPrismaSplitRepository } from "@/repositories/prisma-split-repository";
import { createMockNotificationService } from "@/infrastructure/notifications/mock-notification-service";
import { createMockPaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import { SEED_USERS } from "@/infrastructure/auth/current-user";
import { createSplit, SourceType } from "@/services/create-split";
import { acceptSplit } from "@/services/accept-split";
import { PaymentMode, PayoutMethod } from "@/domain/split/types";

async function main() {
  await prisma.paymentRecord.deleteMany();
  await prisma.auditEvent.deleteMany();
  await prisma.splitItem.deleteMany();
  await prisma.participant.deleteMany();
  await prisma.splitEvent.deleteMany();
  await prisma.user.deleteMany();

  for (const user of SEED_USERS) {
    await prisma.user.create({ data: { ...user } });
  }

  const repo = createPrismaSplitRepository(prisma);
  const notifications = createMockNotificationService();
  const payments = createMockPaymentGateway();

  // Partially settled restaurant split with receipt
  const dinner = await createSplit(repo, notifications, {
    creatorId: "user_1",
    title: "Osteria Dinner",
    source: SourceType.TRANSACTION,
    sourceTransactionId: "txn_ost_88421",
    expectedTotalCents: 9600,
    receiptImageRef: "/receipts/osteria-dinner.png",
    note: "Team dinner downtown",
    taxCents: 480,
    tipCents: 720,
    items: [
      {
        description: "Pasta carbonara",
        amountCents: 2400,
        assignedUserIds: ["user_2"],
      },
      {
        description: "Ribeye",
        amountCents: 4200,
        assignedUserIds: ["user_3"],
      },
      {
        description: "Shared appetizer",
        amountCents: 1800,
        assignedUserIds: ["user_2", "user_3", "user_4"],
      },
    ],
    participants: [
      { userId: "user_2" },
      { userId: "user_3" },
      { userId: "user_4" },
    ],
  });

  await acceptSplit(repo, payments, notifications, {
    splitId: dinner.id,
    participantUserId: "user_2",
    payoutMethod: PayoutMethod.CHECKING,
  });

  // Fully settled coffee split
  const coffee = await createSplit(repo, notifications, {
    creatorId: "user_1",
    title: "Blue Bottle Coffee",
    source: SourceType.MANUAL,
    explicitSharesCents: { user_2: 650, user_3: 650 },
    items: [],
    participants: [{ userId: "user_2" }, { userId: "user_3" }],
  });
  await acceptSplit(repo, payments, notifications, {
    splitId: coffee.id,
    participantUserId: "user_2",
  });
  await acceptSplit(repo, payments, notifications, {
    splitId: coffee.id,
    participantUserId: "user_3",
  });

  // Upcoming Airbnb future split
  await createSplit(repo, notifications, {
    creatorId: "user_1",
    title: "Airbnb NYC",
    source: SourceType.MANUAL,
    dueDate: new Date("2026-10-15T17:00:00.000Z"),
    receiptImageRef: "/receipts/airbnb-nyc.png",
    note: "SoHo loft — split evenly",
    explicitSharesCents: {
      user_2: 30000,
      user_3: 30000,
      user_4: 30000,
    },
    items: [],
    participants: [
      { userId: "user_2" },
      { userId: "user_3" },
      { userId: "user_4" },
    ],
  });

  // Future split with one auto-pay acceptance for demo history
  const cabin = await createSplit(repo, notifications, {
    creatorId: "user_1",
    title: "Lake Cabin Deposit",
    source: SourceType.RECEIPT,
    dueDate: new Date("2026-09-20T12:00:00.000Z"),
    receiptImageRef: "/receipts/cabin-deposit.png",
    explicitSharesCents: { user_2: 15000, user_3: 15000 },
    items: [],
    participants: [{ userId: "user_2" }, { userId: "user_3" }],
  });
  await acceptSplit(repo, payments, notifications, {
    splitId: cabin.id,
    participantUserId: "user_2",
    paymentMode: PaymentMode.AUTO_FUTURE,
  });

  console.log("Seed complete:");
  console.log("- users:", SEED_USERS.length);
  console.log("- sample splits created (partial, settled, future, scheduled)");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
