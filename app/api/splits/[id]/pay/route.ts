import { z } from "zod";
import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { paySplit } from "@/services/settle-split";
import { PayoutMethod } from "@/domain/split/types";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

type RouteContext = { params: Promise<{ id: string }> };

const paySchema = z.object({
  participantUserId: z.string().optional(),
  action: z.enum(["mark_due", "pay_manual", "execute_autopay"]),
  payoutMethod: z.nativeEnum(PayoutMethod).optional(),
});

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = paySchema.parse(await request.json());
    const { repo, payments, notifications } = await createBackend();
    const split = await paySplit(repo, payments, notifications, {
      splitId: id,
      participantUserId: body.participantUserId ?? resolveUserIdFromRequest(request),
      action: body.action,
      payoutMethod: body.payoutMethod,
    });
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}
