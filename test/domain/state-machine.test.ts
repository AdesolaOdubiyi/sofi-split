import { describe, expect, it } from "vitest";
import {
  assertParticipantTransition,
  deriveSplitEventStatus,
  transitionParticipant,
} from "@/domain/split/state-machine";
import {
  ParticipantStatus,
  SplitEventStatus,
  type Participant,
} from "@/domain/split/types";
import { InvalidStateTransitionError } from "@/domain/split/errors";

function participant(status: ParticipantStatus): Participant {
  return {
    id: "p1",
    splitEventId: "s1",
    userId: "u1",
    externalContactRef: null,
    amountOwedCents: 1000,
    amountPaidCents: 0,
    status,
    paymentMode: null,
    acceptedAt: null,
    settledAt: null,
  };
}

describe("participant state machine", () => {
  it("allows immediate accept: AWAITING_ACCEPTANCE -> SETTLED", () => {
    expect(() =>
      assertParticipantTransition(
        ParticipantStatus.AWAITING_ACCEPTANCE,
        ParticipantStatus.SETTLED,
      ),
    ).not.toThrow();
  });

  it("allows future auto accept: AWAITING_ACCEPTANCE -> SCHEDULED_AUTO", () => {
    const next = transitionParticipant(
      participant(ParticipantStatus.AWAITING_ACCEPTANCE),
      ParticipantStatus.SCHEDULED_AUTO,
    );
    expect(next.status).toBe(ParticipantStatus.SCHEDULED_AUTO);
  });

  it("allows future manual accept: AWAITING_ACCEPTANCE -> SCHEDULED_MANUAL", () => {
    const next = transitionParticipant(
      participant(ParticipantStatus.AWAITING_ACCEPTANCE),
      ParticipantStatus.SCHEDULED_MANUAL,
    );
    expect(next.status).toBe(ParticipantStatus.SCHEDULED_MANUAL);
  });

  it("allows disable auto-pay: SCHEDULED_AUTO -> SCHEDULED_MANUAL", () => {
    expect(() =>
      assertParticipantTransition(
        ParticipantStatus.SCHEDULED_AUTO,
        ParticipantStatus.SCHEDULED_MANUAL,
      ),
    ).not.toThrow();
  });

  it("allows manual due: SCHEDULED_MANUAL -> AWAITING_PAYMENT", () => {
    expect(() =>
      assertParticipantTransition(
        ParticipantStatus.SCHEDULED_MANUAL,
        ParticipantStatus.AWAITING_PAYMENT,
      ),
    ).not.toThrow();
  });

  it("allows auto-pay execution: SCHEDULED_AUTO -> SETTLED", () => {
    expect(() =>
      assertParticipantTransition(
        ParticipantStatus.SCHEDULED_AUTO,
        ParticipantStatus.SETTLED,
      ),
    ).not.toThrow();
  });

  it("rejects settled -> anything", () => {
    expect(() =>
      assertParticipantTransition(
        ParticipantStatus.SETTLED,
        ParticipantStatus.AWAITING_ACCEPTANCE,
      ),
    ).toThrow(InvalidStateTransitionError);
  });
});

describe("deriveSplitEventStatus", () => {
  it("is PENDING when nobody has paid", () => {
    expect(
      deriveSplitEventStatus([
        participant(ParticipantStatus.AWAITING_ACCEPTANCE),
        participant(ParticipantStatus.SCHEDULED_AUTO),
      ]),
    ).toBe(SplitEventStatus.PENDING);
  });

  it("is PARTIALLY_PAID when some participants settled", () => {
    expect(
      deriveSplitEventStatus([
        participant(ParticipantStatus.SETTLED),
        participant(ParticipantStatus.AWAITING_ACCEPTANCE),
      ]),
    ).toBe(SplitEventStatus.PARTIALLY_PAID);
  });

  it("is SETTLED when all active participants settled", () => {
    expect(
      deriveSplitEventStatus([
        participant(ParticipantStatus.SETTLED),
        participant(ParticipantStatus.SETTLED),
      ]),
    ).toBe(SplitEventStatus.SETTLED);
  });

  it("is CANCELLED when all participants cancelled", () => {
    expect(
      deriveSplitEventStatus([
        participant(ParticipantStatus.CANCELLED),
        participant(ParticipantStatus.CANCELLED),
      ]),
    ).toBe(SplitEventStatus.CANCELLED);
  });
});
