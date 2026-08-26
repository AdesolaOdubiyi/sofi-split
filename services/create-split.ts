import { allocateSplitShares } from "@/domain/split/calculations";
import { InvalidSplitAllocationError } from "@/domain/split/errors";
import {
  AuditAction,
  ParticipantStatus,
  PaymentMode,
  SourceType,
  SplitEventStatus,
  type SplitEvent,
} from "@/domain/split/types";
import type { SplitRepository } from "@/repositories/split-repository";
import { newId } from "@/lib/id";
import type { NotificationService } from "@/infrastructure/notifications/mock-notification-service";

export type CreateSplitItemInput = {
  description: string;
  amountCents: number;
  assignedUserIds: string[];
  note?: string | null;
};

export type CreateSplitParticipantInput = {
  userId?: string | null;
  externalContactRef?: string | null;
};

export type CreateSplitInput = {
  creatorId: string;
  title: string;
  source: SourceType;
  sourceTransactionId?: string | null;
  /** Required for TRANSACTION; optional elsewhere to assert exact reconcile */
  expectedTotalCents?: number;
  receiptImageRef?: string | null;
  note?: string | null;
  dueDate?: Date | null;
  taxCents?: number;
  tipCents?: number;
  items: CreateSplitItemInput[];
  participants: CreateSplitParticipantInput[];
  /** Optional precomputed shares keyed by userId — skips item allocation when provided */
  explicitSharesCents?: Record<string, number>;
};

export async function createSplit(
  repo: SplitRepository,
  notifications: NotificationService,
  input: CreateSplitInput,
): Promise<SplitEvent> {
  if (input.participants.length === 0) {
    throw new InvalidSplitAllocationError("At least one participant is required");
  }

  if (input.source === SourceType.TRANSACTION && !input.sourceTransactionId) {
    throw new InvalidSplitAllocationError(
      "sourceTransactionId is required when source is TRANSACTION",
    );
  }

  if (input.source === SourceType.TRANSACTION && input.expectedTotalCents == null) {
    throw new InvalidSplitAllocationError(
      "expectedTotalCents is required when source is TRANSACTION",
    );
  }

  const participantDrafts = input.participants.map((p) => ({
    id: newId("part"),
    userId: p.userId ?? null,
    externalContactRef: p.externalContactRef ?? null,
  }));

  /** Maps assignee keys (SoFi userId or externalContactRef) → participant id */
  const assigneeKeyToParticipantId = new Map<string, string>();
  for (const draft of participantDrafts) {
    if (draft.userId) assigneeKeyToParticipantId.set(draft.userId, draft.id);
    if (draft.externalContactRef) {
      assigneeKeyToParticipantId.set(draft.externalContactRef, draft.id);
    }
  }

  let shares: Array<{ participantId: string; amountCents: number }>;
  let totalCents: number;

  if (input.explicitSharesCents) {
    for (const [key, amount] of Object.entries(input.explicitSharesCents)) {
      if (!Number.isInteger(amount) || amount <= 0) {
        throw new InvalidSplitAllocationError(
          `Explicit share for "${key}" must be a positive integer cent amount`,
        );
      }
    }

    shares = participantDrafts.map((draft) => {
      const key = draft.userId ?? draft.externalContactRef;
      if (!key || input.explicitSharesCents![key] == null) {
        throw new InvalidSplitAllocationError(
          `Missing explicit share for participant ${draft.id}`,
        );
      }
      return {
        participantId: draft.id,
        amountCents: input.explicitSharesCents![key],
      };
    });
    totalCents = shares.reduce((s, x) => s + x.amountCents, 0);
  } else {
    if (input.items.length === 0) {
      throw new InvalidSplitAllocationError(
        "Items are required unless explicit shares are provided",
      );
    }

    const allocationItems = input.items.map((item) => {
      const assignedParticipantIds = item.assignedUserIds.map((key) => {
        const pid = assigneeKeyToParticipantId.get(key);
        if (!pid) {
          throw new InvalidSplitAllocationError(
            `Assigned user ${key} is not a participant`,
          );
        }
        return pid;
      });
      return {
        description: item.description,
        amountCents: item.amountCents,
        assignedParticipantIds,
      };
    });

    const result = allocateSplitShares({
      items: allocationItems,
      participantIds: participantDrafts.map((p) => p.id),
      taxCents: input.taxCents ?? 0,
      tipCents: input.tipCents ?? 0,
    });
    shares = result.shares;
    totalCents = result.totalCents;
  }

  if (input.expectedTotalCents != null) {
    if (input.expectedTotalCents <= 0) {
      throw new InvalidSplitAllocationError("expectedTotalCents must be positive");
    }
    if (totalCents !== input.expectedTotalCents) {
      throw new InvalidSplitAllocationError(
        `Allocated total ${totalCents} does not reconcile to expected total ${input.expectedTotalCents}`,
      );
    }
  }

  const shareByParticipant = new Map(
    shares.map((s) => [s.participantId, s.amountCents]),
  );
  const splitId = newId("split");
  const now = new Date();
  const isFuture = input.dueDate != null;

  const split = await repo.createSplit({
    event: {
      id: splitId,
      creatorId: input.creatorId,
      title: input.title,
      totalAmountCents: totalCents,
      source: input.source,
      sourceTransactionId: input.sourceTransactionId ?? null,
      receiptImageRef: input.receiptImageRef ?? null,
      note: input.note ?? null,
      dueDate: input.dueDate ?? null,
      status: SplitEventStatus.PENDING,
      createdAt: now,
      items: input.items.map((item) => ({
        id: newId("item"),
        description: item.description,
        amountCents: item.amountCents,
        assignedParticipantIds: item.assignedUserIds.map(
          (key) => assigneeKeyToParticipantId.get(key)!,
        ),
        note: item.note ?? null,
      })),
      participants: participantDrafts.map((draft) => ({
        id: draft.id,
        userId: draft.userId,
        externalContactRef: draft.externalContactRef,
        amountOwedCents: shareByParticipant.get(draft.id) ?? 0,
        amountPaidCents: 0,
        status: ParticipantStatus.AWAITING_ACCEPTANCE,
        paymentMode: isFuture ? null : PaymentMode.IMMEDIATE,
        acceptedAt: null,
        settledAt: null,
      })),
    },
    initialAudit: {
      id: newId("audit"),
      splitEventId: splitId,
      actorId: input.creatorId,
      action: AuditAction.SPLIT_CREATED,
      metadata: {
        title: input.title,
        totalAmountCents: totalCents,
        expectedTotalCents: input.expectedTotalCents ?? null,
        isFuture,
        source: input.source,
      },
    },
  });

  for (const p of split.participants) {
    if (p.userId && p.userId !== input.creatorId) {
      await notifications.send({
        userId: p.userId,
        type: "SPLIT_CREATED",
        message: `You were added to "${split.title}"`,
        splitEventId: split.id,
      });
    }
  }

  return split;
}

export { SourceType };
