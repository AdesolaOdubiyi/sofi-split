-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "SplitEvent" (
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

-- CreateTable
CREATE TABLE "SplitItem" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "splitEventId" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "assignedParticipantIds" TEXT NOT NULL,
    "note" TEXT,
    CONSTRAINT "SplitItem_splitEventId_fkey" FOREIGN KEY ("splitEventId") REFERENCES "SplitEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Participant" (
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

-- CreateTable
CREATE TABLE "PaymentRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "participantId" TEXT NOT NULL,
    "amountCents" INTEGER NOT NULL,
    "payoutMethod" TEXT NOT NULL,
    "ledgerTransactionId" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PaymentRecord_participantId_fkey" FOREIGN KEY ("participantId") REFERENCES "Participant" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditEvent" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "splitEventId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "metadata" TEXT NOT NULL DEFAULT '{}',
    CONSTRAINT "AuditEvent_splitEventId_fkey" FOREIGN KEY ("splitEventId") REFERENCES "SplitEvent" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "SplitItem_splitEventId_idx" ON "SplitItem"("splitEventId");

-- CreateIndex
CREATE INDEX "Participant_splitEventId_idx" ON "Participant"("splitEventId");

-- CreateIndex
CREATE INDEX "Participant_userId_idx" ON "Participant"("userId");

-- CreateIndex
CREATE INDEX "PaymentRecord_participantId_idx" ON "PaymentRecord"("participantId");

-- CreateIndex
CREATE INDEX "AuditEvent_splitEventId_idx" ON "AuditEvent"("splitEventId");
