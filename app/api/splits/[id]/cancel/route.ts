import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { cancelSplit } from "@/services/cancel-split";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { repo, notifications } = await createBackend();
    const split = await cancelSplit(repo, notifications, {
      splitId: id,
      actorId: resolveUserIdFromRequest(request),
    });
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}
