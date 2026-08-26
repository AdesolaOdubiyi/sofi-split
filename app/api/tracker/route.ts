import { createBackend } from "@/infrastructure/backend";
import { resolveUserIdFromRequest } from "@/infrastructure/auth/current-user";
import { getTracker } from "@/services/get-tracker";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

export async function GET(request: Request) {
  try {
    const userId = resolveUserIdFromRequest(request);
    const { repo } = await createBackend();
    const tracker = await getTracker(repo, userId);
    return jsonOk(tracker);
  } catch (error) {
    return mapDomainError(error);
  }
}
