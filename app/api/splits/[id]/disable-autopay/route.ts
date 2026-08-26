import { z } from "zod";
import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { disableAutopay } from "@/services/disable-autopay";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

type RouteContext = { params: Promise<{ id: string }> };

const schema = z.object({
  participantUserId: z.string().optional(),
  dueNow: z.boolean().optional(),
});

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const body = schema.parse(await request.json().catch(() => ({})));
    const { repo, notifications } = await createBackend();
    const split = await disableAutopay(repo, notifications, {
      splitId: id,
      participantUserId: body.participantUserId ?? resolveUserIdFromRequest(request),
      dueNow: body.dueNow,
    });
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}
