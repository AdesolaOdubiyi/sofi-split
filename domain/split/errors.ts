export class DomainError extends Error {
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class SplitNotFoundError extends DomainError {
  constructor(splitId: string) {
    super(`Split not found: ${splitId}`);
  }
}

export class InvalidSplitAllocationError extends DomainError {
  constructor(message: string) {
    super(message);
  }
}

export class InvalidStateTransitionError extends DomainError {
  constructor(from: string, to: string, context?: string) {
    super(
      `Invalid state transition from ${from} to ${to}${context ? `: ${context}` : ""}`,
    );
  }
}

export class SettledPaymentImmutableError extends DomainError {
  constructor(message = "Settled payment records cannot be modified") {
    super(message);
  }
}

export class UnauthorizedSplitMutationError extends DomainError {
  constructor(message = "Only the split creator may perform this action") {
    super(message);
  }
}

export class ParticipantNotFoundError extends DomainError {
  constructor(participantId: string) {
    super(`Participant not found: ${participantId}`);
  }
}
