/** Domain enums and entities for SoFi Split. Amounts are integer cents. */

export enum SplitEventStatus {
  PENDING = "PENDING",
  PARTIALLY_PAID = "PARTIALLY_PAID",
  SETTLED = "SETTLED",
  CANCELLED = "CANCELLED",
  DISPUTED = "DISPUTED",
}

export enum ParticipantStatus {
  AWAITING_ACCEPTANCE = "AWAITING_ACCEPTANCE",
  SCHEDULED_AUTO = "SCHEDULED_AUTO",
  SCHEDULED_MANUAL = "SCHEDULED_MANUAL",
  AWAITING_PAYMENT = "AWAITING_PAYMENT",
  SETTLED = "SETTLED",
  DISPUTED = "DISPUTED",
  CANCELLED = "CANCELLED",
}

export enum PaymentMode {
  IMMEDIATE = "IMMEDIATE",
  MANUAL_FUTURE = "MANUAL_FUTURE",
  AUTO_FUTURE = "AUTO_FUTURE",
}

export enum SourceType {
  TRANSACTION = "TRANSACTION",
  MANUAL = "MANUAL",
  RECEIPT = "RECEIPT",
}

export enum PayoutMethod {
  CHECKING = "CHECKING",
  SAVINGS = "SAVINGS",
  INVEST = "INVEST",
  CRYPTO = "CRYPTO",
  CREDIT_PAYOFF = "CREDIT_PAYOFF",
}

export enum AuditAction {
  SPLIT_CREATED = "SPLIT_CREATED",
  SPLIT_UPDATED = "SPLIT_UPDATED",
  PARTICIPANT_ACCEPTED = "PARTICIPANT_ACCEPTED",
  AUTO_PAY_AUTHORIZED = "AUTO_PAY_AUTHORIZED",
  AUTO_PAY_DISABLED = "AUTO_PAY_DISABLED",
  PAYMENT_SETTLED = "PAYMENT_SETTLED",
  ACCEPTANCE_INVALIDATED = "ACCEPTANCE_INVALIDATED",
  SPLIT_CANCELLED = "SPLIT_CANCELLED",
  MANUAL_PAYMENT_DUE = "MANUAL_PAYMENT_DUE",
  GROW_DESTINATION_SELECTED = "GROW_DESTINATION_SELECTED",
}

export type User = {
  id: string;
  name: string;
  email: string;
};

export type SplitItem = {
  id: string;
  splitEventId: string;
  description: string;
  amountCents: number;
  assignedParticipantIds: string[];
  note: string | null;
};

export type PaymentRecord = {
  id: string;
  participantId: string;
  amountCents: number;
  payoutMethod: PayoutMethod;
  ledgerTransactionId: string;
  timestamp: Date;
};

export type Participant = {
  id: string;
  splitEventId: string;
  userId: string | null;
  externalContactRef: string | null;
  amountOwedCents: number;
  amountPaidCents: number;
  status: ParticipantStatus;
  paymentMode: PaymentMode | null;
  acceptedAt: Date | null;
  settledAt: Date | null;
  paymentRecords?: PaymentRecord[];
};

export type AuditEvent = {
  id: string;
  splitEventId: string;
  actorId: string;
  action: AuditAction | string;
  timestamp: Date;
  metadata: Record<string, unknown>;
};

export type SplitEvent = {
  id: string;
  creatorId: string;
  title: string;
  totalAmountCents: number;
  source: SourceType;
  sourceTransactionId: string | null;
  receiptImageRef: string | null;
  note: string | null;
  dueDate: Date | null;
  status: SplitEventStatus;
  createdAt: Date;
  items: SplitItem[];
  participants: Participant[];
  auditEvents?: AuditEvent[];
};

export type TrackerEntry = {
  splitEventId: string;
  title: string;
  totalAmountCents: number;
  memberShareCents: number;
  amountPaidCents: number;
  amountRemainingCents: number;
  dueDate: Date | null;
  status: SplitEventStatus;
  participantStatus: ParticipantStatus;
  paymentMode: PaymentMode | null;
  receiptImageRef: string | null;
  latestActivityAt: Date;
  isCreator: boolean;
  participants: Array<{
    id: string;
    userId: string | null;
    externalContactRef: string | null;
    amountOwedCents: number;
    amountPaidCents: number;
    status: ParticipantStatus;
  }>;
};

export type TrackerView = {
  owedToYou: TrackerEntry[];
  youOwe: TrackerEntry[];
  scheduled: TrackerEntry[];
  settled: TrackerEntry[];
  cancelledOrDisputed: TrackerEntry[];
};
