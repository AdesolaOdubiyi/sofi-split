import type {
  AuditEvent,
  PaymentRecord,
  SplitEvent,
  TrackerEntry,
  TrackerView,
} from "@/domain/split/types";
import {
  ParticipantStatus,
  SplitEventStatus,
} from "@/domain/split/types";
import type {
  CreateSplitPersistenceInput,
  SplitRepository,
} from "@/repositories/split-repository";
import { newId as createPrefixedId } from "@/lib/id";

export function newId(prefix: string): string {
  return createPrefixedId(prefix);
}

function cloneSplit(split: SplitEvent): SplitEvent {
  return structuredClone(split);
}

export function createInMemorySplitRepository(): SplitRepository {
  const splits = new Map<string, SplitEvent>();
  const payments = new Map<string, PaymentRecord>();

  async function getSplitById(id: string): Promise<SplitEvent | null> {
    const found = splits.get(id);
    return found ? cloneSplit(found) : null;
  }

  async function createSplit(
    input: CreateSplitPersistenceInput,
  ): Promise<SplitEvent> {
    const { event, initialAudit } = input;
    const split: SplitEvent = {
      ...event,
      items: event.items.map((item) => ({
        ...item,
        splitEventId: event.id,
      })),
      participants: event.participants.map((p) => ({
        ...p,
        splitEventId: event.id,
        paymentRecords: [],
      })),
      auditEvents: [
        {
          ...initialAudit,
          timestamp: initialAudit.timestamp ?? new Date(),
        },
      ],
    };
    splits.set(split.id, split);
    return cloneSplit(split);
  }

  async function saveSplit(split: SplitEvent): Promise<SplitEvent> {
    const existing = splits.get(split.id);
    const mergedAudits = mergeAppendOnlyAudits(
      existing?.auditEvents ?? [],
      split.auditEvents ?? [],
    );
    const next: SplitEvent = {
      ...cloneSplit(split),
      auditEvents: mergedAudits,
    };
    splits.set(split.id, next);
    return cloneSplit(next);
  }

  async function createPaymentRecord(
    record: PaymentRecord,
  ): Promise<PaymentRecord> {
    payments.set(record.id, record);
    for (const split of splits.values()) {
      const participant = split.participants.find(
        (p) => p.id === record.participantId,
      );
      if (participant) {
        participant.paymentRecords = [
          ...(participant.paymentRecords ?? []),
          record,
        ];
      }
    }
    return { ...record };
  }

  async function appendAuditEvent(
    event: Omit<AuditEvent, "timestamp"> & { timestamp?: Date },
  ): Promise<AuditEvent> {
    const audit: AuditEvent = {
      ...event,
      timestamp: event.timestamp ?? new Date(),
    };
    const split = splits.get(event.splitEventId);
    if (!split) {
      throw new Error(`Cannot append audit to missing split ${event.splitEventId}`);
    }
    // Append-only: never mutate prior entries
    split.auditEvents = [...(split.auditEvents ?? []), audit];
    return { ...audit, metadata: { ...audit.metadata } };
  }

  async function listSplitsForUser(userId: string): Promise<SplitEvent[]> {
    return [...splits.values()]
      .filter(
        (s) =>
          s.creatorId === userId ||
          s.participants.some((p) => p.userId === userId),
      )
      .map(cloneSplit);
  }

  async function getTrackerForUser(userId: string): Promise<TrackerView> {
    const all = await listSplitsForUser(userId);
    return buildTrackerView(all, userId);
  }

  return {
    createSplit,
    getSplitById,
    saveSplit,
    createPaymentRecord,
    appendAuditEvent,
    listSplitsForUser,
    getTrackerForUser,
  };
}

export function buildTrackerView(
  splits: SplitEvent[],
  userId: string,
): TrackerView {
  const view: TrackerView = {
    owedToYou: [],
    youOwe: [],
    scheduled: [],
    settled: [],
    cancelledOrDisputed: [],
  };

  for (const split of splits) {
    const entry = toTrackerEntry(split, userId);
    if (!entry) continue;

    if (
      split.status === SplitEventStatus.CANCELLED ||
      split.status === SplitEventStatus.DISPUTED
    ) {
      view.cancelledOrDisputed.push(entry);
      continue;
    }

    if (split.status === SplitEventStatus.SETTLED) {
      view.settled.push(entry);
      continue;
    }

    const member = split.participants.find((p) => p.userId === userId);
    const isScheduled =
      member?.status === ParticipantStatus.SCHEDULED_AUTO ||
      member?.status === ParticipantStatus.SCHEDULED_MANUAL ||
      member?.status === ParticipantStatus.AWAITING_PAYMENT;

    if (isScheduled) {
      view.scheduled.push(entry);
      continue;
    }

    // A creator who is also a participant (e.g. they owe a share of a
    // future split they organized) is bucketed by their own obligation
    // first; the organizer-only "owed to you" aggregate below is for
    // creators with no stake of their own, or once their own share settles.
    if (
      member &&
      member.status !== ParticipantStatus.SETTLED &&
      member.status !== ParticipantStatus.CANCELLED
    ) {
      view.youOwe.push(entry);
      continue;
    }

    if (split.creatorId === userId) {
      const othersOwe = split.participants.some(
        (p) =>
          p.userId !== userId &&
          p.status !== ParticipantStatus.SETTLED &&
          p.status !== ParticipantStatus.CANCELLED,
      );
      if (othersOwe || split.status === SplitEventStatus.PARTIALLY_PAID) {
        view.owedToYou.push(entry);
      } else if (split.status === SplitEventStatus.PENDING) {
        view.owedToYou.push(entry);
      }
    }
  }

  return view;
}

function toTrackerEntry(
  split: SplitEvent,
  userId: string,
): TrackerEntry | null {
  const isCreator = split.creatorId === userId;
  const member = split.participants.find((p) => p.userId === userId);

  if (!isCreator && !member) return null;

  // A creator with their own unsettled stake (e.g. they owe a share of a
  // future split they organized) is shown their own obligation; the
  // organizer aggregate only applies once they have no stake of their own.
  const ownStake =
    member != null &&
    member.status !== ParticipantStatus.SETTLED &&
    member.status !== ParticipantStatus.CANCELLED;
  const useOrganizerAggregate = isCreator && !ownStake;

  const memberShareCents = useOrganizerAggregate
    ? split.participants
        .filter((p) => p.userId !== userId)
        .reduce((sum, p) => sum + p.amountOwedCents, 0)
    : (member?.amountOwedCents ?? 0);

  const amountPaidCents = useOrganizerAggregate
    ? split.participants
        .filter((p) => p.userId !== userId)
        .reduce((sum, p) => sum + p.amountPaidCents, 0)
    : (member?.amountPaidCents ?? 0);

  const latestActivityAt =
    split.auditEvents && split.auditEvents.length > 0
      ? split.auditEvents.reduce(
          (latest, e) => (e.timestamp > latest ? e.timestamp : latest),
          split.createdAt,
        )
      : split.createdAt;

  return {
    splitEventId: split.id,
    title: split.title,
    totalAmountCents: split.totalAmountCents,
    memberShareCents,
    amountPaidCents,
    amountRemainingCents: Math.max(0, memberShareCents - amountPaidCents),
    dueDate: split.dueDate,
    status: split.status,
    participantStatus: member?.status ?? ParticipantStatus.AWAITING_ACCEPTANCE,
    paymentMode: member?.paymentMode ?? null,
    receiptImageRef: split.receiptImageRef,
    latestActivityAt,
    isCreator,
    participants: split.participants.map((p) => ({
      id: p.id,
      userId: p.userId,
      externalContactRef: p.externalContactRef,
      amountOwedCents: p.amountOwedCents,
      amountPaidCents: p.amountPaidCents,
      status: p.status,
    })),
  };
}

function mergeAppendOnlyAudits(
  existing: AuditEvent[],
  incoming: AuditEvent[],
): AuditEvent[] {
  const byId = new Map<string, AuditEvent>();
  for (const event of existing) byId.set(event.id, event);
  for (const event of incoming) {
    if (!byId.has(event.id)) {
      byId.set(event.id, event);
    }
    // Existing entries are never overwritten — immutable ledger
  }
  const ordered: AuditEvent[] = [];
  const seen = new Set<string>();
  for (const event of [...existing, ...incoming]) {
    if (seen.has(event.id)) continue;
    seen.add(event.id);
    ordered.push(byId.get(event.id)!);
  }
  return ordered;
}
