import {
  assertParticipantTransition,
  deriveSplitEventStatus,
  isFutureSplit,
} from "@/domain/split/state-machine";
import {
  ParticipantNotFoundError,
  SplitNotFoundError,
  UnauthorizedSplitMutationError,
} from "@/domain/split/errors";
import {
  AuditAction,
  ParticipantStatus,
  PaymentMode,
  PayoutMethod,
  type Participant,
  type SplitEvent,
} from "@/domain/split/types";
import type { PaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import type { NotificationService } from "@/infrastructure/notifications/mock-notification-service";
import type { SplitRepository } from "@/repositories/split-repository";
import { newId } from "@/lib/id";

export type AcceptSplitInput = {
  splitId: string;
  /** SoFi member user id — preferred for logged-in accept */
  participantUserId?: string;
  /** Direct participant row id — used for external / tokenized pay */
  participantId?: string;
  /** Required for future splits: AUTO_FUTURE or MANUAL_FUTURE */
  paymentMode?: PaymentMode.AUTO_FUTURE | PaymentMode.MANUAL_FUTURE;
  payoutMethod?: PayoutMethod;
};

function findParticipant(
  split: SplitEvent,
  input: AcceptSplitInput,
): Participant {
  if (input.participantId) {
    const byId = split.participants.find((p) => p.id === input.participantId);
    if (!byId) throw new ParticipantNotFoundError(input.participantId);
    return byId;
  }
  if (input.participantUserId) {
    const byUser = split.participants.find(
      (p) => p.userId === input.participantUserId,
    );
    if (!byUser) throw new ParticipantNotFoundError(input.participantUserId);
    return byUser;
  }
  throw new ParticipantNotFoundError("unknown");
}

function actorIdFor(participant: Participant): string {
  return participant.userId ?? participant.externalContactRef ?? "external";
}

export async function acceptSplit(
  repo: SplitRepository,
  payments: PaymentGateway,
  notifications: NotificationService,
  input: AcceptSplitInput,
): Promise<SplitEvent> {
  const split = await repo.getSplitById(input.splitId);
  if (!split) throw new SplitNotFoundError(input.splitId);

  const participant = findParticipant(split, input);

  if (participant.status !== ParticipantStatus.AWAITING_ACCEPTANCE) {
    throw new UnauthorizedSplitMutationError(
      `Participant cannot accept from status ${participant.status}`,
    );
  }

  const future = isFutureSplit(split.dueDate);
  const now = new Date();
  const actorId = actorIdFor(participant);

  if (future) {
    const mode = input.paymentMode;
    if (
      mode !== PaymentMode.AUTO_FUTURE &&
      mode !== PaymentMode.MANUAL_FUTURE
    ) {
      throw new UnauthorizedSplitMutationError(
        "Future splits require AUTO_FUTURE or MANUAL_FUTURE payment mode",
      );
    }

    const nextStatus =
      mode === PaymentMode.AUTO_FUTURE
        ? ParticipantStatus.SCHEDULED_AUTO
        : ParticipantStatus.SCHEDULED_MANUAL;

    assertParticipantTransition(participant.status, nextStatus);

    participant.status = nextStatus;
    participant.paymentMode = mode;
    participant.acceptedAt = now;

    await repo.appendAuditEvent({
      id: newId("audit"),
      splitEventId: split.id,
      actorId,
      action: AuditAction.PARTICIPANT_ACCEPTED,
      metadata: {
        participantId: participant.id,
        paymentMode: mode,
      },
    });

    if (mode === PaymentMode.AUTO_FUTURE) {
      await repo.appendAuditEvent({
        id: newId("audit"),
        splitEventId: split.id,
        actorId,
        action: AuditAction.AUTO_PAY_AUTHORIZED,
        metadata: {
          participantId: participant.id,
          dueDate: split.dueDate?.toISOString() ?? null,
        },
      });
    }

    split.status = deriveSplitEventStatus(split.participants);
    await repo.saveSplit(split);

    await notifications.send({
      userId: split.creatorId,
      type: "SPLIT_ACCEPTED",
      message: `A participant accepted "${split.title}"`,
      splitEventId: split.id,
    });

    return (await repo.getSplitById(split.id))!;
  }

  // Immediate: accept settles
  assertParticipantTransition(
    participant.status,
    ParticipantStatus.SETTLED,
  );

  const payoutMethod = input.payoutMethod ?? PayoutMethod.CHECKING;
  const paymentResult = await payments.settlePayment({
    participantId: participant.id,
    amountCents: participant.amountOwedCents,
    payoutMethod,
  });

  const paymentRecord = await repo.createPaymentRecord({
    id: newId("pay"),
    participantId: participant.id,
    amountCents: participant.amountOwedCents,
    payoutMethod,
    ledgerTransactionId: paymentResult.ledgerTransactionId,
    timestamp: now,
  });

  participant.status = ParticipantStatus.SETTLED;
  participant.paymentMode = PaymentMode.IMMEDIATE;
  participant.acceptedAt = now;
  participant.settledAt = now;
  participant.amountPaidCents = participant.amountOwedCents;
  participant.paymentRecords = [
    ...(participant.paymentRecords ?? []),
    paymentRecord,
  ];

  await repo.appendAuditEvent({
    id: newId("audit"),
    splitEventId: split.id,
    actorId,
    action: AuditAction.PARTICIPANT_ACCEPTED,
    metadata: { participantId: participant.id },
  });

  await repo.appendAuditEvent({
    id: newId("audit"),
    splitEventId: split.id,
    actorId,
    action: AuditAction.PAYMENT_SETTLED,
    metadata: {
      participantId: participant.id,
      amountCents: participant.amountOwedCents,
      ledgerTransactionId: paymentResult.ledgerTransactionId,
      paymentRecordId: paymentRecord.id,
      external: !participant.userId,
    },
  });

  split.status = deriveSplitEventStatus(split.participants);
  await repo.saveSplit(split);

  await notifications.send({
    userId: split.creatorId,
    type: "PAYMENT_SETTLED",
    message: `Payment received for "${split.title}"`,
    splitEventId: split.id,
  });

  return (await repo.getSplitById(split.id))!;
}
