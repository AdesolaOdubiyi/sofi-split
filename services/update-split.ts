import {
  assertParticipantTransition,
  canEditParticipant,
  deriveSplitEventStatus,
  isAcceptedButUnsettled,
} from "@/domain/split/state-machine";
import {
  SettledPaymentImmutableError,
  SplitNotFoundError,
  UnauthorizedSplitMutationError,
} from "@/domain/split/errors";
import {
  AuditAction,
  ParticipantStatus,
  type SplitEvent,
} from "@/domain/split/types";
import type { NotificationService } from "@/infrastructure/notifications/mock-notification-service";
import type { SplitRepository } from "@/repositories/split-repository";
import { newId } from "@/lib/id";

export type UpdateSplitInput = {
  splitId: string;
  actorId: string;
  title?: string;
  note?: string | null;
  receiptImageRef?: string | null;
  dueDate?: Date | null;
  participantUpdates?: Array<{
    participantId: string;
    amountOwedCents: number;
  }>;
};

export async function updateSplit(
  repo: SplitRepository,
  notifications: NotificationService,
  input: UpdateSplitInput,
): Promise<SplitEvent> {
  const split = await repo.getSplitById(input.splitId);
  if (!split) throw new SplitNotFoundError(input.splitId);

  if (split.creatorId !== input.actorId) {
    throw new UnauthorizedSplitMutationError();
  }

  const priorAudits = [...(split.auditEvents ?? [])];

  if (input.title !== undefined) split.title = input.title;
  if (input.note !== undefined) split.note = input.note;
  if (input.receiptImageRef !== undefined) {
    split.receiptImageRef = input.receiptImageRef;
  }
  if (input.dueDate !== undefined) split.dueDate = input.dueDate;

  const invalidated: string[] = [];

  if (input.participantUpdates) {
    for (const update of input.participantUpdates) {
      const participant = split.participants.find(
        (p) => p.id === update.participantId,
      );
      if (!participant) continue;

      if (!canEditParticipant(participant)) {
        throw new SettledPaymentImmutableError(
          `Participant ${participant.id} is settled and cannot be edited`,
        );
      }

      if (participant.paymentRecords && participant.paymentRecords.length > 0) {
        throw new SettledPaymentImmutableError();
      }

      const previousAmount = participant.amountOwedCents;
      const materialChange = previousAmount !== update.amountOwedCents;
      participant.amountOwedCents = update.amountOwedCents;

      if (materialChange && isAcceptedButUnsettled(participant)) {
        const previousStatus = participant.status;
        assertParticipantTransition(
          previousStatus,
          ParticipantStatus.AWAITING_ACCEPTANCE,
        );
        participant.status = ParticipantStatus.AWAITING_ACCEPTANCE;
        participant.acceptedAt = null;
        participant.paymentMode = null;
        invalidated.push(participant.id);

        await repo.appendAuditEvent({
          id: newId("audit"),
          splitEventId: split.id,
          actorId: input.actorId,
          action: AuditAction.ACCEPTANCE_INVALIDATED,
          metadata: {
            participantId: participant.id,
            previousStatus,
            previousAmountCents: previousAmount,
            newAmountCents: update.amountOwedCents,
          },
        });

        if (participant.userId) {
          await notifications.send({
            userId: participant.userId,
            type: "ACCEPTANCE_INVALIDATED",
            message: `Your share on "${split.title}" was updated and needs re-acceptance`,
            splitEventId: split.id,
          });
        }
      }
    }

    split.totalAmountCents = split.participants.reduce(
      (sum, p) => sum + p.amountOwedCents,
      0,
    );
  }

  await repo.appendAuditEvent({
    id: newId("audit"),
    splitEventId: split.id,
    actorId: input.actorId,
    action: AuditAction.SPLIT_UPDATED,
    metadata: {
      title: split.title,
      invalidatedParticipantIds: invalidated,
      participantUpdates: input.participantUpdates ?? [],
    },
  });

  split.status = deriveSplitEventStatus(split.participants);
  await repo.saveSplit(split);

  const refreshed = (await repo.getSplitById(split.id))!;
  // Prior audit entries must still exist (append-only)
  for (const prior of priorAudits) {
    const stillThere = refreshed.auditEvents?.some((e) => e.id === prior.id);
    if (!stillThere) {
      throw new Error("Audit history was mutated; append-only violated");
    }
  }

  return refreshed;
}
