import { describe, expect, it, beforeEach } from "vitest";
import { createInMemorySplitRepository } from "@/repositories/in-memory-split-repository";
import { createMockPaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import { createMockNotificationService } from "@/infrastructure/notifications/mock-notification-service";
import { createSplit, SourceType } from "@/services/create-split";
import { acceptSplit } from "@/services/accept-split";
import { paySplit } from "@/services/settle-split";
import { disableAutopay } from "@/services/disable-autopay";
import { cancelSplit } from "@/services/cancel-split";
import { updateSplit } from "@/services/update-split";
import { getTracker } from "@/services/get-tracker";
import {
  AuditAction,
  ParticipantStatus,
  PaymentMode,
  PayoutMethod,
  SplitEventStatus,
} from "@/domain/split/types";
import { SettledPaymentImmutableError, InvalidSplitAllocationError } from "@/domain/split/errors";
import type { SplitRepository } from "@/repositories/split-repository";
import type { PaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import type { NotificationService } from "@/infrastructure/notifications/mock-notification-service";

function setup() {
  const repo = createInMemorySplitRepository();
  const payments = createMockPaymentGateway();
  const notifications = createMockNotificationService();
  return { repo, payments, notifications };
}

async function createDinner(repo: SplitRepository, notifications: NotificationService) {
  return createSplit(repo, notifications, {
    creatorId: "user_1",
    title: "Dinner",
    source: SourceType.TRANSACTION,
    sourceTransactionId: "txn_restaurant_1",
    expectedTotalCents: 5500,
    taxCents: 200,
    tipCents: 300,
    items: [
      {
        description: "Pasta",
        amountCents: 2000,
        assignedUserIds: ["user_2"],
      },
      {
        description: "Steak",
        amountCents: 3000,
        assignedUserIds: ["user_3"],
      },
    ],
    participants: [{ userId: "user_2" }, { userId: "user_3" }],
  });
}

describe("immediate split flow", () => {
  let repo: SplitRepository;
  let payments: PaymentGateway;
  let notifications: ReturnType<typeof createMockNotificationService>;

  beforeEach(() => {
    ({ repo, payments, notifications } = setup());
  });

  it("creates a split with awaiting participants and audit", async () => {
    const split = await createDinner(repo, notifications);
    expect(split.status).toBe(SplitEventStatus.PENDING);
    expect(split.participants).toHaveLength(2);
    expect(
      split.participants.every(
        (p) => p.status === ParticipantStatus.AWAITING_ACCEPTANCE,
      ),
    ).toBe(true);
    expect(split.auditEvents?.[0]?.action).toBe(AuditAction.SPLIT_CREATED);
    expect(split.totalAmountCents).toBe(5500);
  });

  it("settles a participant on immediate accept and creates payment record", async () => {
    const split = await createDinner(repo, notifications);
    const updated = await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      payoutMethod: PayoutMethod.CHECKING,
    });

    const p2 = updated.participants.find((p) => p.userId === "user_2")!;
    expect(p2.status).toBe(ParticipantStatus.SETTLED);
    expect(p2.amountPaidCents).toBe(p2.amountOwedCents);
    expect(p2.paymentRecords?.length).toBe(1);
    expect(updated.status).toBe(SplitEventStatus.PARTIALLY_PAID);

    const actions = updated.auditEvents?.map((a) => a.action) ?? [];
    expect(actions).toContain(AuditAction.PARTICIPANT_ACCEPTED);
    expect(actions).toContain(AuditAction.PAYMENT_SETTLED);
  });

  it("marks event SETTLED when all participants settle", async () => {
    const split = await createDinner(repo, notifications);
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
    });
    const final = await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_3",
    });
    expect(final.status).toBe(SplitEventStatus.SETTLED);
  });
});

describe("future split flow", () => {
  let repo: SplitRepository;
  let payments: PaymentGateway;
  let notifications: ReturnType<typeof createMockNotificationService>;

  beforeEach(() => {
    ({ repo, payments, notifications } = setup());
  });

  async function createAirbnb() {
    return createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Airbnb NYC",
      source: SourceType.MANUAL,
      dueDate: new Date("2026-10-15T12:00:00Z"),
      receiptImageRef: "/receipts/airbnb.png",
      note: "Weekend trip",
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
  }

  it("accepts with auto-pay without settling", async () => {
    const split = await createAirbnb();
    const updated = await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });
    const p = updated.participants.find((x) => x.userId === "user_2")!;
    expect(p.status).toBe(ParticipantStatus.SCHEDULED_AUTO);
    expect(p.paymentMode).toBe(PaymentMode.AUTO_FUTURE);
    expect(p.amountPaidCents).toBe(0);
    const actions = updated.auditEvents?.map((a) => a.action) ?? [];
    expect(actions).toContain(AuditAction.AUTO_PAY_AUTHORIZED);
  });

  it("accepts with manual pay without settling", async () => {
    const split = await createAirbnb();
    const updated = await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_3",
      paymentMode: PaymentMode.MANUAL_FUTURE,
    });
    const p = updated.participants.find((x) => x.userId === "user_3")!;
    expect(p.status).toBe(ParticipantStatus.SCHEDULED_MANUAL);
  });

  it("disables auto-pay to scheduled manual", async () => {
    const split = await createAirbnb();
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });
    const updated = await disableAutopay(repo, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      dueNow: false,
    });
    const p = updated.participants.find((x) => x.userId === "user_2")!;
    expect(p.status).toBe(ParticipantStatus.SCHEDULED_MANUAL);
    expect(
      updated.auditEvents?.some((a) => a.action === AuditAction.AUTO_PAY_DISABLED),
    ).toBe(true);
  });

  it("moves manual scheduled to awaiting payment then settles", async () => {
    const split = await createAirbnb();
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_3",
      paymentMode: PaymentMode.MANUAL_FUTURE,
    });
    await paySplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_3",
      action: "mark_due",
    });
    const settled = await paySplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_3",
      action: "pay_manual",
      payoutMethod: PayoutMethod.SAVINGS,
    });
    const p = settled.participants.find((x) => x.userId === "user_3")!;
    expect(p.status).toBe(ParticipantStatus.SETTLED);
    expect(p.paymentRecords?.length).toBe(1);
  });

  it("executes mock auto-pay settlement", async () => {
    const split = await createAirbnb();
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });
    const settled = await paySplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      action: "execute_autopay",
    });
    const p = settled.participants.find((x) => x.userId === "user_2")!;
    expect(p.status).toBe(ParticipantStatus.SETTLED);
  });

  it("cancels future split, invalidates autopay, preserves history", async () => {
    const split = await createAirbnb();
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });
    const before = (await repo.getSplitById(split.id))!;
    const beforeCount = before.auditEvents?.length ?? 0;

    const cancelled = await cancelSplit(repo, notifications, {
      splitId: split.id,
      actorId: "user_1",
    });

    expect(cancelled.status).toBe(SplitEventStatus.CANCELLED);
    expect(
      cancelled.participants.every((p) => p.status === ParticipantStatus.CANCELLED),
    ).toBe(true);
    expect((cancelled.auditEvents?.length ?? 0)).toBeGreaterThan(beforeCount);
    expect(
      cancelled.auditEvents?.some((a) => a.action === AuditAction.SPLIT_CREATED),
    ).toBe(true);
  });
  it("rejects pay_manual unless mark_due happened first", async () => {
    const split = await createAirbnb();
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_3",
      paymentMode: PaymentMode.MANUAL_FUTURE,
    });
    await expect(
      paySplit(repo, payments, notifications, {
        splitId: split.id,
        participantUserId: "user_3",
        action: "pay_manual",
      }),
    ).rejects.toThrow(/mark_due/);
  });

  it("records previousStatus accurately on cancel", async () => {
    const split = await createAirbnb();
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });
    const cancelled = await cancelSplit(repo, notifications, {
      splitId: split.id,
      actorId: "user_1",
    });
    const cancelAudit = cancelled.auditEvents?.find(
      (a) => a.action === AuditAction.SPLIT_CANCELLED,
    );
    expect(cancelAudit?.metadata.previousStatus).toBe(SplitEventStatus.PENDING);
  });

  it("disables auto-pay to awaiting payment when dueNow", async () => {
    const split = await createAirbnb();
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });
    const updated = await disableAutopay(repo, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      dueNow: true,
    });
    const p = updated.participants.find((x) => x.userId === "user_2")!;
    expect(p.status).toBe(ParticipantStatus.AWAITING_PAYMENT);
  });
});

describe("create validation", () => {
  it("rejects TRANSACTION without expectedTotalCents", async () => {
    const { repo, notifications } = setup();
    await expect(
      createSplit(repo, notifications, {
        creatorId: "user_1",
        title: "Bad txn",
        source: SourceType.TRANSACTION,
        sourceTransactionId: "txn_1",
        items: [
          {
            description: "X",
            amountCents: 100,
            assignedUserIds: ["user_2"],
          },
        ],
        participants: [{ userId: "user_2" }],
      }),
    ).rejects.toBeInstanceOf(InvalidSplitAllocationError);
  });

  it("rejects negative explicit shares", async () => {
    const { repo, notifications } = setup();
    await expect(
      createSplit(repo, notifications, {
        creatorId: "user_1",
        title: "Bad shares",
        source: SourceType.MANUAL,
        explicitSharesCents: { user_2: -100 },
        items: [],
        participants: [{ userId: "user_2" }],
      }),
    ).rejects.toBeInstanceOf(InvalidSplitAllocationError);
  });

  it("rejects when allocated total mismatches expectedTotalCents", async () => {
    const { repo, notifications } = setup();
    await expect(
      createSplit(repo, notifications, {
        creatorId: "user_1",
        title: "Mismatch",
        source: SourceType.TRANSACTION,
        sourceTransactionId: "txn_x",
        expectedTotalCents: 9999,
        items: [
          {
            description: "X",
            amountCents: 100,
            assignedUserIds: ["user_2"],
          },
        ],
        participants: [{ userId: "user_2" }],
      }),
    ).rejects.toBeInstanceOf(InvalidSplitAllocationError);
  });
});

describe("editing and immutable ledger", () => {
  it("edit before acceptance updates amount and appends audit", async () => {
    const { repo, notifications } = setup();
    const split = await createDinner(repo, notifications);
    const p2 = split.participants.find((p) => p.userId === "user_2")!;
    const updated = await updateSplit(repo, notifications, {
      splitId: split.id,
      actorId: "user_1",
      participantUpdates: [
        { participantId: p2.id, amountOwedCents: p2.amountOwedCents - 100 },
      ],
    });
    expect(
      updated.participants.find((p) => p.id === p2.id)?.amountOwedCents,
    ).toBe(p2.amountOwedCents - 100);
    expect(
      updated.auditEvents?.some((a) => a.action === AuditAction.SPLIT_UPDATED),
    ).toBe(true);
  });

  it("edit after acceptance resets participant to awaiting acceptance", async () => {
    const { repo, payments, notifications } = setup();
    const split = await createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Airbnb",
      source: SourceType.MANUAL,
      dueDate: new Date("2026-10-15"),
      explicitSharesCents: { user_2: 30000 },
      items: [],
      participants: [{ userId: "user_2" }],
    });
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });
    const accepted = (await repo.getSplitById(split.id))!;
    const p = accepted.participants[0];
    const updated = await updateSplit(repo, notifications, {
      splitId: split.id,
      actorId: "user_1",
      participantUpdates: [{ participantId: p.id, amountOwedCents: 28000 }],
    });
    const refreshed = updated.participants[0];
    expect(refreshed.status).toBe(ParticipantStatus.AWAITING_ACCEPTANCE);
    expect(
      updated.auditEvents?.some(
        (a) => a.action === AuditAction.ACCEPTANCE_INVALIDATED,
      ),
    ).toBe(true);
    expect(
      updated.auditEvents?.some((a) => a.action === AuditAction.PARTICIPANT_ACCEPTED),
    ).toBe(true);
  });

  it("rejects editing a settled participant", async () => {
    const { repo, payments, notifications } = setup();
    const split = await createDinner(repo, notifications);
    await acceptSplit(repo, payments, notifications, {
      splitId: split.id,
      participantUserId: "user_2",
    });
    const settled = (await repo.getSplitById(split.id))!;
    const p2 = settled.participants.find((p) => p.userId === "user_2")!;
    await expect(
      updateSplit(repo, notifications, {
        splitId: split.id,
        actorId: "user_1",
        participantUpdates: [
          { participantId: p2.id, amountOwedCents: 1 },
        ],
      }),
    ).rejects.toBeInstanceOf(SettledPaymentImmutableError);
  });
});

describe("tracker categorization", () => {
  it("groups owedToYou, youOwe, scheduled, settled, cancelled", async () => {
    const { repo, payments, notifications } = setup();

    const dinner = await createDinner(repo, notifications);
    await acceptSplit(repo, payments, notifications, {
      splitId: dinner.id,
      participantUserId: "user_2",
    });

    const future = await createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Cabin",
      source: SourceType.MANUAL,
      dueDate: new Date("2026-11-01"),
      explicitSharesCents: { user_1: 5000 },
      items: [],
      participants: [{ userId: "user_1" }],
    });
    // user_1 is creator and participant — accept as self for scheduled
    await acceptSplit(repo, payments, notifications, {
      splitId: future.id,
      participantUserId: "user_1",
      paymentMode: PaymentMode.AUTO_FUTURE,
    });

    const settledSplit = await createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Coffee",
      source: SourceType.MANUAL,
      explicitSharesCents: { user_2: 500 },
      items: [],
      participants: [{ userId: "user_2" }],
    });
    await acceptSplit(repo, payments, notifications, {
      splitId: settledSplit.id,
      participantUserId: "user_2",
    });

    const cancelled = await createSplit(repo, notifications, {
      creatorId: "user_1",
      title: "Cancelled Trip",
      source: SourceType.MANUAL,
      dueDate: new Date("2026-12-01"),
      explicitSharesCents: { user_2: 1000 },
      items: [],
      participants: [{ userId: "user_2" }],
    });
    await cancelSplit(repo, notifications, {
      splitId: cancelled.id,
      actorId: "user_1",
    });

    const tracker = await getTracker(repo, "user_1");
    expect(tracker.owedToYou.some((e) => e.splitEventId === dinner.id)).toBe(
      true,
    );
    expect(tracker.scheduled.some((e) => e.splitEventId === future.id)).toBe(
      true,
    );
    expect(tracker.settled.some((e) => e.splitEventId === settledSplit.id)).toBe(
      true,
    );
    expect(
      tracker.cancelledOrDisputed.some((e) => e.splitEventId === cancelled.id),
    ).toBe(true);

    const trackerAsChris = await getTracker(repo, "user_3");
    expect(
      trackerAsChris.youOwe.some((e) => e.splitEventId === dinner.id),
    ).toBe(true);
  });
});
