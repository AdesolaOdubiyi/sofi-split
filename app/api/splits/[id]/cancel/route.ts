import { createBackend } from "@/infrastructure/backend";
import { getCurrentUserId } from "@/infrastructure/auth/current-user";
import { cancelSplit } from "@/services/cancel-split";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const { repo, notifications } = createBackend();
    const split = await cancelSplit(repo, notifications, {
      splitId: id,
      actorId: getCurrentUserId(),
    });
    return jsonOk(split);
  } catch (error) {
    return mapDomainError(error);
  }
}
