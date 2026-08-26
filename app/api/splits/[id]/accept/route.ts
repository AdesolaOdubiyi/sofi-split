import { z } from "zod";
import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { acceptSplit } from "@/services/accept-split";
import { PaymentMode, PayoutMethod } from "@/domain/split/types";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

type RouteContext = { params: Promise<{ id: string }> };

const acceptSchema = z.object({
  participantUserId: z.string().optional(),
  participantId: z.string().optional(),
  paymentMode: z
    .enum([PaymentMode.AUTO_FUTURE, PaymentMode.MANUAL_FUTURE])
    .optional(),
  payoutMethod: z.nativeEnum(PayoutMethod).optional(),
});

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = acceptSchema.parse(await request.json().catch(() => ({})));
    const { repo, payments, notifications } = createBackend();
    const split = await acceptSplit(repo, payments, notifications, {
      splitId: id,
      participantUserId: body.participantId
        ? body.participantUserId
        : (body.participantUserId ?? resolveUserIdFromRequest(request)),
      participantId: body.participantId,
      paymentMode: body.paymentMode,
      payoutMethod: body.payoutMethod,
    });
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}
