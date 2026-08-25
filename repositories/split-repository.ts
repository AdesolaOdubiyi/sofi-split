import type {
  AuditEvent,
  PaymentRecord,
  SplitEvent,
  TrackerView,
} from "@/domain/split/types";

export type CreateSplitPersistenceInput = {
  event: Omit<SplitEvent, "items" | "participants" | "auditEvents"> & {
    items: Omit<SplitEvent["items"][number], "splitEventId">[];
    participants: Omit<
      SplitEvent["participants"][number],
      "splitEventId" | "paymentRecords"
    >[];
  };
  initialAudit: Omit<AuditEvent, "timestamp"> & { timestamp?: Date };
};

export type SplitRepository = {
  createSplit(input: CreateSplitPersistenceInput): Promise<SplitEvent>;
  getSplitById(id: string): Promise<SplitEvent | null>;
  saveSplit(split: SplitEvent): Promise<SplitEvent>;
  createPaymentRecord(record: PaymentRecord): Promise<PaymentRecord>;
  appendAuditEvent(
    event: Omit<AuditEvent, "timestamp"> & { timestamp?: Date },
  ): Promise<AuditEvent>;
  listSplitsForUser(userId: string): Promise<SplitEvent[]>;
  getTrackerForUser(userId: string): Promise<TrackerView>;
};
