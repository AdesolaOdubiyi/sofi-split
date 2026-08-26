import { assertParticipantTransition, deriveSplitEventStatus } from "@/domain/split/state-machine";
import {
  ParticipantNotFoundError,
  SplitNotFoundError,
} from "@/domain/split/errors";
import {
  AuditAction,
  ParticipantStatus,
  PaymentMode,
  type SplitEvent,
} from "@/domain/split/types";
import type { NotificationService } from "@/infrastructure/notifications/mock-notification-service";
import type { SplitRepository } from "@/repositories/split-repository";
import { newId } from "@/lib/id";

export type DisableAutopayInput = {
  splitId: string;
  participantUserId: string;
  /** If true and due date has passed, move to AWAITING_PAYMENT */
  dueNow?: boolean;
};

export async function disableAutopay(
  repo: SplitRepository,
  notifications: NotificationService,
  input: DisableAutopayInput,
): Promise<SplitEvent> {
  const split = await repo.getSplitById(input.splitId);
  if (!split) throw new SplitNotFoundError(input.splitId);

  const participant = split.participants.find(
    (p) => p.userId === input.participantUserId,
  );
  if (!participant) {
    throw new ParticipantNotFoundError(input.participantUserId);
  }

  const dueNow =
    input.dueNow === true ||
    (split.dueDate != null && split.dueDate.getTime() <= Date.now());

  const nextStatus = dueNow
    ? ParticipantStatus.AWAITING_PAYMENT
    : ParticipantStatus.SCHEDULED_MANUAL;

  if (participant.status === nextStatus) return split;

  assertParticipantTransition(participant.status, nextStatus);

  participant.status = nextStatus;
  participant.paymentMode = PaymentMode.MANUAL_FUTURE;

  await repo.appendAuditEvent({
    id: newId("audit"),
    splitEventId: split.id,
    actorId: input.participantUserId,
    action: AuditAction.AUTO_PAY_DISABLED,
    metadata: {
      participantId: participant.id,
      nextStatus,
    },
  });

  split.status = deriveSplitEventStatus(split.participants);
  await repo.saveSplit(split);

  await notifications.send({
    userId: split.creatorId,
    type: "AUTO_PAY_DISABLED",
    message: `Auto-pay disabled on "${split.title}"`,
    splitEventId: split.id,
  });

  return (await repo.getSplitById(split.id))!;
}
