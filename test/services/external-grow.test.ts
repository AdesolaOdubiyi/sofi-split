import { describe, expect, it } from "vitest";
import { createInMemorySplitRepository } from "@/repositories/in-memory-split-repository";
import { createMockNotificationService } from "@/infrastructure/notifications/mock-notification-service";
import { createMockPaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import { createSplit, SourceType } from "@/services/create-split";
import { acceptSplit } from "@/services/accept-split";
import { setGrowDestination } from "@/services/set-grow-destination";
import {
  encodeExternalPayToken,
  decodeExternalPayToken,
} from "@/lib/external-pay-token";
import {
  AuditAction,
  ParticipantStatus,
  PayoutMethod,
  SplitEventStatus,
} from "@/domain/split/types";
import { UnauthorizedSplitMutationError } from "@/domain/split/errors";

describe("external pay + grow golden path pieces", () => {
  it("encodes and decodes external pay tokens", () => {
    const token = encodeExternalPayToken("split_1", "part_9");
    expect(decodeExternalPayToken(token)).toEqual({
      splitId: "split_1",
      participantId: "part_9",
    });
    expect(decodeExternalPayToken("!!!")).toBeNull();
  });

  it("creates split with shared item + external contact and settles via participantId", async () => {
    const repo = createInMemorySplitRepository();
    const notifications = createMockNotificationService();
    const payments = createMockPaymentGateway();

    const split = await createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Cava Demo",
      source: SourceType.TRANSACTION,
      sourceTransactionId: "txn_cava_demo",
      expectedTotalCents: 5500,
      taxCents: 200,
      tipCents: 300,
      items: [
        {
          description: "Bowl",
          amountCents: 2000,
          assignedUserIds: ["user_2"],
        },
        {
          description: "Shared sides",
          amountCents: 3000,
          assignedUserIds: ["user_2", "ext:maya"],
        },
      ],
      participants: [
        { userId: "user_2" },
        { externalContactRef: "ext:maya" },
      ],
    });

    expect(split.totalAmountCents).toBe(5500);
    const external = split.participants.find(
      (p) => p.externalContactRef === "ext:maya",
    )!;
    expect(external.userId).toBeNull();
    expect(external.amountOwedCents).toBeGreaterThan(0);

    const paid = await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantId: external.id,
    });
    const after = paid.participants.find((p) => p.id === external.id)!;
    expect(after.status).toBe(ParticipantStatus.SETTLED);
    expect(paid.status).toBe(SplitEventStatus.PARTIALLY_PAID);
  });

  it("lets creator set Grow destination after money lands; blocks before", async () => {
    const repo = createInMemorySplitRepository();
    const notifications = createMockNotificationService();
    const payments = createMockPaymentGateway();

    const split = await createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Grow Dinner",
      source: SourceType.MANUAL,
      explicitSharesCents: { user_2: 2500 },
      items: [],
      participants: [{ userId: "user_2" }],
    });

    await expect(
      setGrowDestination(repo, {
        splitId: split.id,
        creatorId: "user_1",
        payoutMethod: PayoutMethod.SAVINGS,
      }),
    ).rejects.toBeInstanceOf(UnauthorizedSplitMutationError);

    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
    });

    const grown = await setGrowDestination(repo, {
      splitId: split.id,
      creatorId: "user_1",
      payoutMethod: PayoutMethod.INVEST,
    });
    const growAudit = grown.auditEvents?.find(
      (a) => a.action === AuditAction.GROW_DESTINATION_SELECTED,
    );
    expect(growAudit?.metadata.payoutMethod).toBe(PayoutMethod.INVEST);

    await expect(
      setGrowDestination(repo, {
        splitId: split.id,
        creatorId: "user_2",
        payoutMethod: PayoutMethod.CRYPTO,
      }),
    ).rejects.toBeInstanceOf(UnauthorizedSplitMutationError);
  });
});
