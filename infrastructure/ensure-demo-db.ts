/**
 * On Vercel (and similar serverless), the repo filesystem is read-only.
 * Point SQLite at /tmp and ensure schema + seed personas exist.
 */
import { SEED_USERS } from "@/infrastructure/auth/current-user";
import type { PrismaClient } from "@prisma/client";

/** Must run before `new PrismaClient()`. */
export function configureDatabaseUrl(): void {
  if (process.env.VERCEL || process.env.SOFI_USE_TMP_DB === "1") {
    process.env.DATABASE_URL = "file:/tmp/sofi-split.db";
  }
}

// Side-effect: apply as early as this module loads (e.g. via backend import chain).
configureDatabaseUrl();

const SCHEMA_SQL = `
CREATE TABLE IF NOT EXISTS "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE UNIQUE INDEX IF NOT EXISTS "User_email_key" ON "User"("email");

CREATE TABLE IF NOT EXISTS "SplitEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "creatorId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "totalAmountCents" INTEGER NOT NULL,
    "source" TEXT NOT NULL,
    "sourceTransactionId" TEXT,
    "receiptImageRef" TEXT,
    "note" TEXT,
    "dueDate" DATETIME,
    "status" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS "SplitItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "splitEventId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "assignedParticipantIds" TEXT NOT NULL,
    "note" TEXT,
    CONSTRAINT "SplitItem_splitEventId_fkey" FOREIGN KEY ("splitEventId") REFERENCES "SplitEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "SplitItem_splitEventId_idx" ON "SplitItem"("splitEventId");

CREATE TABLE IF NOT EXISTS "Participant" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "splitEventId" TEXT NOT NULL,
    "userId" TEXT,
    "externalContactRef" TEXT,
    "amountOwedCents" INTEGER NOT NULL,
    "amountPaidCents" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL,
    "paymentMode" TEXT,
    "acceptedAt" DATETIME,
    "settledAt" DATETIME,
    CONSTRAINT "Participant_splitEventId_fkey" FOREIGN KEY ("splitEventId") REFERENCES "SplitEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "Participant_splitEventId_idx" ON "Participant"("splitEventId");
CREATE INDEX IF NOT EXISTS "Participant_userId_idx" ON "Participant"("userId");

CREATE TABLE IF NOT EXISTS "PaymentRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "participantId" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "payoutMethod" TEXT NOT NULL,
    "ledgerTransactionId" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentRecord_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "PaymentRecord_participantId_idx" ON "PaymentRecord"("participantId");

CREATE TABLE IF NOT EXISTS "AuditEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "splitEventId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" TEXT NOT NULL DEFAULT '{}',
    CONSTRAINT "AuditEvent_splitEventId_fkey" FOREIGN KEY ("splitEventId") REFERENCES "SplitEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE INDEX IF NOT EXISTS "AuditEvent_splitEventId_idx" ON "AuditEvent"("splitEventId");
`;

const globalEnsure = globalThis as unknown as {
  sofiDbReady?: Promise<void>;
};

export async function ensureDemoDatabase(prisma: PrismaClient): Promise<void> {
  if (!globalEnsure.sofiDbReady) {
    globalEnsure.sofiDbReady = (async () => {
      for (const stmt of SCHEMA_SQL.split(";")
        .map((s) => s.trim())
        .filter(Boolean)) {
        await prisma.$executeRawUnsafe(stmt);
      }
      const users = await prisma.user.count();
      if (users === 0) {
        for (const user of SEED_USERS) {
          await prisma.user.create({
            data: { id: user.id, name: user.name, email: user.email },
          });
        }
      }
    })().catch((error) => {
      globalEnsure.sofiDbReady = undefined;
      throw error;
    });
  }
  await globalEnsure.sofiDbReady;
}
