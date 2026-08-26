import { z } from "zod";
import { SourceType } from "@/domain/split/types";
import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { createSplit } from "@/services/create-split";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

const createSplitSchema = z.object({
  title: z.string().min(1),
  source: z.nativeEnum(SourceType),
  sourceTransactionId: z.string().nullable().optional(),
  expectedTotalCents: z.number().int().positive().optional(),
  receiptImageRef: z.string().nullable().optional(),
  note: z.string().nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  taxCents: z.number().int().nonnegative().optional(),
  tipCents: z.number().int().nonnegative().optional(),
  items: z
    .array(
      z.object({
        description: z.string().min(1),
        amountCents: z.number().int().nonnegative(),
        assignedUserIds: z.array(z.string()).min(1),
        note: z.string().nullable().optional(),
      }),
    )
    .default([]),
  participants: z
    .array(
      z.object({
        userId: z.string().nullable().optional(),
        externalContactRef: z.string().nullable().optional(),
      }),
    )
    .min(1),
  explicitSharesCents: z.record(z.string(), z.number().int().positive()).optional(),
});

export async function POST(request: Request) {
  try {
    const body = createSplitSchema.parse(await request.json());
    const { repo, notifications } = await createBackend();
    const split = await createSplit(repo, notifications, {
      creatorId: resolveUserIdFromRequest(request),
      title: body.title,
      source: body.source,
      sourceTransactionId: body.sourceTransactionId,
      expectedTotalCents: body.expectedTotalCents,
      receiptImageRef: body.receiptImageRef,
      note: body.note,
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      taxCents: body.taxCents,
      tipCents: body.tipCents,
      items: body.items,
      participants: body.participants,
      explicitSharesCents: body.explicitSharesCents,
    });
    return jsonOk(split, 201);
  } catch (error) {
    return mapDomainError(error);
  }
}
