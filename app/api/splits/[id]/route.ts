import { z } from "zod";
import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { updateSplit } from "@/services/update-split";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";
import { SplitNotFoundError } from "@/domain/split/errors";

type RouteContext = { params: Promise<{ id: string }> };

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  note: z.string().nullable().optional(),
  receiptImageRef: z.string().nullable().optional(),
  dueDate: z.string().datetime().nullable().optional(),
  participantUpdates: z
    .array(
      z.object({
        participantId: z.string(),
        amountOwedCents: z.number().int().nonnegative(),
      }),
    )
    .optional(),
});

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { repo } = await createBackend();
    const split = await repo.getSplitById(id);
    if (!split) throw new SplitNotFoundError(id);
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}

export async function PATCH(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = patchSchema.parse(await request.json());
    const { repo, notifications } = await createBackend();
    const split = await updateSplit(repo, notifications, {
      splitId: id,
      actorId: resolveUserIdFromRequest(request),
      title: body.title,
      note: body.note,
      receiptImageRef: body.receiptImageRef,
      dueDate:
        body.dueDate === undefined
          ? undefined
          : body.dueDate
            ? new Date(body.dueDate)
            : null,
      participantUpdates: body.participantUpdates,
    });
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}
