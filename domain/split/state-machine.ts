import {
  ParticipantStatus,
  SplitEventStatus,
  type Participant,
} from "@/domain/split/types";
import { InvalidStateTransitionError } from "@/domain/split/errors";

const PARTICIPANT_TRANSITIONS: Record<
  ParticipantStatus,
  readonly ParticipantStatus[]
> = {
  [ParticipantStatus.AWAITING_ACCEPTANCE]: [
    ParticipantStatus.SETTLED,
    ParticipantStatus.SCHEDULED_AUTO,
    ParticipantStatus.SCHEDULED_MANUAL,
    ParticipantStatus.CANCELLED,
  ],
  [ParticipantStatus.SCHEDULED_AUTO]: [
    ParticipantStatus.SETTLED,
    ParticipantStatus.SCHEDULED_MANUAL,
    ParticipantStatus.AWAITING_PAYMENT,
    ParticipantStatus.AWAITING_ACCEPTANCE,
    ParticipantStatus.CANCELLED,
  ],
  [ParticipantStatus.SCHEDULED_MANUAL]: [
    ParticipantStatus.AWAITING_PAYMENT,
    ParticipantStatus.AWAITING_ACCEPTANCE,
    ParticipantStatus.CANCELLED,
  ],
  [ParticipantStatus.AWAITING_PAYMENT]: [
    ParticipantStatus.SETTLED,
    ParticipantStatus.AWAITING_ACCEPTANCE,
    ParticipantStatus.CANCELLED,
  ],
  [ParticipantStatus.SETTLED]: [],
  [ParticipantStatus.DISPUTED]: [ParticipantStatus.CANCELLED],
  [ParticipantStatus.CANCELLED]: [],
};

export function assertParticipantTransition(
  from: ParticipantStatus,
  to: ParticipantStatus,
): void {
  const allowed = PARTICIPANT_TRANSITIONS[from];
  if (!allowed.includes(to)) {
    throw new InvalidStateTransitionError(from, to, "participant");
  }
}

export function transitionParticipant(
  participant: Participant,
  to: ParticipantStatus,
): Participant {
  assertParticipantTransition(participant.status, to);
  return { ...participant, status: to };
}

/** Derive aggregate SplitEvent status from live participant statuses. */
export function deriveSplitEventStatus(
  participants: ReadonlyArray<Pick<Participant, "status">>,
): SplitEventStatus {
  if (participants.length === 0) {
    return SplitEventStatus.PENDING;
  }

  const statuses = participants.map((p) => p.status);

  if (statuses.every((s) => s === ParticipantStatus.CANCELLED)) {
    return SplitEventStatus.CANCELLED;
  }

  if (statuses.some((s) => s === ParticipantStatus.DISPUTED)) {
    return SplitEventStatus.DISPUTED;
  }

  const active = statuses.filter((s) => s !== ParticipantStatus.CANCELLED);
  if (active.length === 0) {
    return SplitEventStatus.CANCELLED;
  }

  if (active.every((s) => s === ParticipantStatus.SETTLED)) {
    return SplitEventStatus.SETTLED;
  }

  if (active.some((s) => s === ParticipantStatus.SETTLED)) {
    return SplitEventStatus.PARTIALLY_PAID;
  }

  return SplitEventStatus.PENDING;
}

export function isFutureSplit(dueDate: Date | null | undefined): boolean {
  return dueDate != null;
}

export function canEditParticipant(participant: Participant): boolean {
  return participant.status !== ParticipantStatus.SETTLED;
}

export function isAcceptedButUnsettled(participant: Participant): boolean {
  return (
    participant.status === ParticipantStatus.SCHEDULED_AUTO ||
    participant.status === ParticipantStatus.SCHEDULED_MANUAL ||
    participant.status === ParticipantStatus.AWAITING_PAYMENT
  );
}
