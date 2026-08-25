import { createBackend } from "@/infrastructure/backend";
import { getCurrentUserId } from "@/infrastructure/auth/current-user";
import { getTracker } from "@/services/get-tracker";
import { jsonOk, mapDomainError } from "@/app/api/_lib/http";

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const userId = url.searchParams.get("userId") ?? getCurrentUserId();
    const { repo } = createBackend();
    const tracker = await getTracker(repo, userId);
    return jsonOk(tracker);
  } catch (error) {
    return mapDomainError(error);
  }
}
