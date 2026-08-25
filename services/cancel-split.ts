import {
  assertParticipantTransition,
} from "@/domain/split/state-machine";
import {
  SplitNotFoundError,
  UnauthorizedSplitMutationError,
} from "@/domain/split/errors";
import {
  AuditAction,
  ParticipantStatus,
  SplitEventStatus,
  type SplitEvent,
} from "@/domain/split/types";
import type { NotificationService } from "@/infrastructure/notifications/mock-notification-service";
import type { SplitRepository } from "@/repositories/split-repository";
import { newId } from "@/lib/id";

export type CancelSplitInput = {
  splitId: string;
  actorId: string;
};

export async function cancelSplit(
  repo: SplitRepository,
  notifications: NotificationService,
  input: CancelSplitInput,
): Promise<SplitEvent> {
  const split = await repo.getSplitById(input.splitId);
  if (!split) throw new SplitNotFoundError(input.splitId);

  if (split.creatorId !== input.actorId) {
    throw new UnauthorizedSplitMutationError();
  }

  if (!split.dueDate) {
    throw new UnauthorizedSplitMutationError(
      "Only future splits can be cancelled in this MVP",
    );
  }

  if (split.status === SplitEventStatus.SETTLED) {
    throw new UnauthorizedSplitMutationError("Cannot cancel a settled split");
  }

  if (
    split.participants.some((p) => p.status === ParticipantStatus.SETTLED)
  ) {
    throw new UnauthorizedSplitMutationError(
      "Cannot cancel a split after any participant has settled",
    );
  }

  const previousStatus = split.status;
  const priorAuditCount = split.auditEvents?.length ?? 0;

  for (const participant of split.participants) {
    assertParticipantTransition(
      participant.status,
      ParticipantStatus.CANCELLED,
    );
    participant.status = ParticipantStatus.CANCELLED;
    // Invalidate any auto-pay authorization
    participant.paymentMode = null;
  }

  split.status = SplitEventStatus.CANCELLED;

  await repo.appendAuditEvent({
    id: newId("audit"),
    splitEventId: split.id,
    actorId: input.actorId,
    action: AuditAction.SPLIT_CANCELLED,
    metadata: {
      previousStatus,
      invalidatedAutopay: true,
    },
  });

  await repo.saveSplit(split);

  const refreshed = (await repo.getSplitById(split.id))!;
  if ((refreshed.auditEvents?.length ?? 0) < priorAuditCount + 1) {
    throw new Error("Audit history must be preserved on cancel");
  }

  for (const p of refreshed.participants) {
    if (p.userId && p.userId !== input.actorId) {
      await notifications.send({
        userId: p.userId,
        type: "SPLIT_CANCELLED",
        message: `"${refreshed.title}" was cancelled`,
        splitEventId: refreshed.id,
      });
    }
  }

  return refreshed;
}
