import { configureDatabaseUrl } from "@/infrastructure/ensure-demo-db";
import { PrismaClient } from "@prisma/client";
import type {
  AuditEvent,
  Participant,
  PaymentRecord,
  SplitEvent,
  SplitItem,
  TrackerView,
} from "@/domain/split/types";
import {
  ParticipantStatus,
  PaymentMode,
  PayoutMethod,
  SourceType,
  SplitEventStatus,
} from "@/domain/split/types";
import { buildTrackerView } from "@/repositories/in-memory-split-repository";
import type {
  CreateSplitPersistenceInput,
  SplitRepository,
} from "@/repositories/split-repository";

configureDatabaseUrl();

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

// Reuse client across hot reloads and Vercel isolate invocations
globalForPrisma.prisma = prisma;

function parseJsonArray(value: string): string[] {
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? (parsed as string[]) : [];
  } catch {
    return [];
  }
}

function parseJsonObject(value: string): Record<string, unknown> {
  try {
    const parsed = JSON.parse(value) as unknown;
    return parsed && typeof parsed === "object"
      ? (parsed as Record<string, unknown>)
      : {};
  } catch {
    return {};
  }
}

type PrismaSplitRow = Awaited<
  ReturnType<typeof prisma.splitEvent.findUnique>
> & {
  items: Array<{
    id: string;
    splitEventId: string;
    description: string;
    amountCents: number;
    assignedParticipantIds: string;
    note: string | null;
  }>;
  participants: Array<{
    id: string;
    splitEventId: string;
    userId: string | null;
    externalContactRef: string | null;
    amountOwedCents: number;
    amountPaidCents: number;
    status: string;
    paymentMode: string | null;
    acceptedAt: Date | null;
    settledAt: Date | null;
    paymentRecords: Array<{
      id: string;
      participantId: string;
      amountCents: number;
      payoutMethod: string;
      ledgerTransactionId: string;
      timestamp: Date;
    }>;
  }>;
  auditEvents: Array<{
    id: string;
    splitEventId: string;
    actorId: string;
    action: string;
    timestamp: Date;
    metadata: string;
  }>;
};

function mapSplit(row: NonNullable<PrismaSplitRow>): SplitEvent {
  return {
    id: row.id,
    creatorId: row.creatorId,
    title: row.title,
    totalAmountCents: row.totalAmountCents,
    source: row.source as SourceType,
    sourceTransactionId: row.sourceTransactionId,
    receiptImageRef: row.receiptImageRef,
    note: row.note,
    dueDate: row.dueDate,
    status: row.status as SplitEventStatus,
    createdAt: row.createdAt,
    items: row.items.map(
      (item): SplitItem => ({
        id: item.id,
        splitEventId: item.splitEventId,
        description: item.description,
        amountCents: item.amountCents,
        assignedParticipantIds: parseJsonArray(item.assignedParticipantIds),
        note: item.note,
      }),
    ),
    participants: row.participants.map(
      (p): Participant => ({
        id: p.id,
        splitEventId: p.splitEventId,
        userId: p.userId,
        externalContactRef: p.externalContactRef,
        amountOwedCents: p.amountOwedCents,
        amountPaidCents: p.amountPaidCents,
        status: p.status as ParticipantStatus,
        paymentMode: (p.paymentMode as PaymentMode | null) ?? null,
        acceptedAt: p.acceptedAt,
        settledAt: p.settledAt,
        paymentRecords: p.paymentRecords.map(
          (pay): PaymentRecord => ({
            id: pay.id,
            participantId: pay.participantId,
            amountCents: pay.amountCents,
            payoutMethod: pay.payoutMethod as PayoutMethod,
            ledgerTransactionId: pay.ledgerTransactionId,
            timestamp: pay.timestamp,
          }),
        ),
      }),
    ),
    auditEvents: row.auditEvents.map(
      (a): AuditEvent => ({
        id: a.id,
        splitEventId: a.splitEventId,
        actorId: a.actorId,
        action: a.action,
        timestamp: a.timestamp,
        metadata: parseJsonObject(a.metadata),
      }),
    ),
  };
}

const includeAll = {
  items: true,
  participants: { include: { paymentRecords: true } },
  auditEvents: { orderBy: { timestamp: "asc" as const } },
};

export function createPrismaSplitRepository(
  client: PrismaClient = prisma,
): SplitRepository {
  return {
    async createSplit(input: CreateSplitPersistenceInput) {
      const { event, initialAudit } = input;
      await client.splitEvent.create({
        data: {
          id: event.id,
          creatorId: event.creatorId,
          title: event.title,
          totalAmountCents: event.totalAmountCents,
          source: event.source,
          sourceTransactionId: event.sourceTransactionId,
          receiptImageRef: event.receiptImageRef,
          note: event.note,
          dueDate: event.dueDate,
          status: event.status,
          createdAt: event.createdAt,
          items: {
            create: event.items.map((item) => ({
              id: item.id,
              description: item.description,
              amountCents: item.amountCents,
              assignedParticipantIds: JSON.stringify(
                item.assignedParticipantIds,
              ),
              note: item.note,
            })),
          },
          participants: {
            create: event.participants.map((p) => ({
              id: p.id,
              userId: p.userId,
              externalContactRef: p.externalContactRef,
              amountOwedCents: p.amountOwedCents,
              amountPaidCents: p.amountPaidCents,
              status: p.status,
              paymentMode: p.paymentMode,
              acceptedAt: p.acceptedAt,
              settledAt: p.settledAt,
            })),
          },
          auditEvents: {
            create: {
              id: initialAudit.id,
              actorId: initialAudit.actorId,
              action: initialAudit.action,
              timestamp: initialAudit.timestamp ?? new Date(),
              metadata: JSON.stringify(initialAudit.metadata),
            },
          },
        },
      });
      const created = await client.splitEvent.findUniqueOrThrow({
        where: { id: event.id },
        include: includeAll,
      });
      return mapSplit(created as NonNullable<PrismaSplitRow>);
    },

    async getSplitById(id) {
      const row = await client.splitEvent.findUnique({
        where: { id },
        include: includeAll,
      });
      return row ? mapSplit(row as NonNullable<PrismaSplitRow>) : null;
    },

    async saveSplit(split) {
      await client.$transaction(async (tx) => {
        await tx.splitEvent.update({
          where: { id: split.id },
          data: {
            title: split.title,
            totalAmountCents: split.totalAmountCents,
            source: split.source,
            sourceTransactionId: split.sourceTransactionId,
            receiptImageRef: split.receiptImageRef,
            note: split.note,
            dueDate: split.dueDate,
            status: split.status,
          },
        });

        for (const p of split.participants) {
          await tx.participant.update({
            where: { id: p.id },
            data: {
              amountOwedCents: p.amountOwedCents,
              amountPaidCents: p.amountPaidCents,
              status: p.status,
              paymentMode: p.paymentMode,
              acceptedAt: p.acceptedAt,
              settledAt: p.settledAt,
            },
          });
        }

        // Items: replace only when provided (edit path may not touch items)
        if (split.items.length > 0) {
          for (const item of split.items) {
            await tx.splitItem.update({
              where: { id: item.id },
              data: {
                description: item.description,
                amountCents: item.amountCents,
                assignedParticipantIds: JSON.stringify(
                  item.assignedParticipantIds,
                ),
                note: item.note,
              },
            });
          }
        }
      });

      const row = await client.splitEvent.findUniqueOrThrow({
        where: { id: split.id },
        include: includeAll,
      });
      return mapSplit(row as NonNullable<PrismaSplitRow>);
    },

    async createPaymentRecord(record) {
      // Settled payments are insert-only — never update
      const created = await client.paymentRecord.create({
        data: {
          id: record.id,
          participantId: record.participantId,
          amountCents: record.amountCents,
          payoutMethod: record.payoutMethod,
          ledgerTransactionId: record.ledgerTransactionId,
          timestamp: record.timestamp,
        },
      });
      return {
        id: created.id,
        participantId: created.participantId,
        amountCents: created.amountCents,
        payoutMethod: created.payoutMethod as PayoutMethod,
        ledgerTransactionId: created.ledgerTransactionId,
        timestamp: created.timestamp,
      };
    },

    async appendAuditEvent(event) {
      const created = await client.auditEvent.create({
        data: {
          id: event.id,
          splitEventId: event.splitEventId,
          actorId: event.actorId,
          action: event.action,
          timestamp: event.timestamp ?? new Date(),
          metadata: JSON.stringify(event.metadata),
        },
      });
      return {
        id: created.id,
        splitEventId: created.splitEventId,
        actorId: created.actorId,
        action: created.action,
        timestamp: created.timestamp,
        metadata: parseJsonObject(created.metadata),
      };
    },

    async listSplitsForUser(userId) {
      const rows = await client.splitEvent.findMany({
        where: {
          OR: [
            { creatorId: userId },
            { participants: { some: { userId } } },
          ],
        },
        include: includeAll,
        orderBy: { createdAt: "desc" },
      });
      return rows.map((row) => mapSplit(row as NonNullable<PrismaSplitRow>));
    },

    async getTrackerForUser(userId): Promise<TrackerView> {
      const splits = await this.listSplitsForUser(userId);
      return buildTrackerView(splits, userId);
    },
  };
}
