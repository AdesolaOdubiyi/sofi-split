import { assertParticipantTransition, deriveSplitEventStatus } from "@/domain/split/state-machine";
import {
  InvalidStateTransitionError,
  ParticipantNotFoundError,
  SplitNotFoundError,
} from "@/domain/split/errors";
import {
  AuditAction,
  ParticipantStatus,
  PaymentMode,
  PayoutMethod,
  type SplitEvent,
} from "@/domain/split/types";
import type { PaymentGateway } from "@/infrastructure/payments/mock-payment-gateway";
import type { NotificationService } from "@/infrastructure/notifications/mock-notification-service";
import type { SplitRepository } from "@/repositories/split-repository";
import { newId } from "@/lib/id";

export type PaySplitInput = {
  splitId: string;
  participantUserId: string;
  /** mark_due | pay_manual | execute_autopay */
  action: "mark_due" | "pay_manual" | "execute_autopay";
  payoutMethod?: PayoutMethod;
};

export async function paySplit(
  repo: SplitRepository,
  payments: PaymentGateway,
  notifications: NotificationService,
  input: PaySplitInput,
): Promise<SplitEvent> {
  const split = await repo.getSplitById(input.splitId);
  if (!split) throw new SplitNotFoundError(input.splitId);

  const participant = split.participants.find(
    (p) => p.userId === input.participantUserId,
  );
  if (!participant) {
    throw new ParticipantNotFoundError(input.participantUserId);
  }

  if (input.action === "mark_due") {
    assertParticipantTransition(
      participant.status,
      ParticipantStatus.AWAITING_PAYMENT,
    );
    participant.status = ParticipantStatus.AWAITING_PAYMENT;
    await repo.appendAuditEvent({
      id: newId("audit"),
      splitEventId: split.id,
      actorId: input.participantUserId,
      action: AuditAction.MANUAL_PAYMENT_DUE,
      metadata: { participantId: participant.id },
    });
    split.status = deriveSplitEventStatus(split.participants);
    await repo.saveSplit(split);
    return (await repo.getSplitById(split.id))!;
  }

  if (input.action === "pay_manual") {
    if (participant.status !== ParticipantStatus.AWAITING_PAYMENT) {
      throw new InvalidStateTransitionError(
        participant.status,
        ParticipantStatus.SETTLED,
        "pay_manual requires AWAITING_PAYMENT; call mark_due first",
      );
    }
  }

  if (input.action === "execute_autopay") {
    assertParticipantTransition(
      participant.status,
      ParticipantStatus.SETTLED,
    );
    if (participant.status !== ParticipantStatus.SCHEDULED_AUTO) {
      throw new InvalidStateTransitionError(
        participant.status,
        ParticipantStatus.SETTLED,
        "execute_autopay requires SCHEDULED_AUTO",
      );
    }
  }

  assertParticipantTransition(participant.status, ParticipantStatus.SETTLED);

  const now = new Date();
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
  participant.settledAt = now;
  participant.amountPaidCents = participant.amountOwedCents;
  if (input.action === "execute_autopay") {
    participant.paymentMode = PaymentMode.AUTO_FUTURE;
  }
  participant.paymentRecords = [
    ...(participant.paymentRecords ?? []),
    paymentRecord,
  ];

  await repo.appendAuditEvent({
    id: newId("audit"),
    splitEventId: split.id,
    actorId: input.participantUserId,
    action: AuditAction.PAYMENT_SETTLED,
    metadata: {
      participantId: participant.id,
      amountCents: participant.amountOwedCents,
      ledgerTransactionId: paymentResult.ledgerTransactionId,
      via: input.action,
      paymentRecordId: paymentRecord.id,
    },
  });

  split.status = deriveSplitEventStatus(split.participants);
  await repo.saveSplit(split);

  await notifications.send({
    userId: split.creatorId,
    type: "PAYMENT_SETTLED",
    message: `Payment settled for "${split.title}"`,
    splitEventId: split.id,
  });

  return (await repo.getSplitById(split.id))!;
}
