import type { TrackerView } from "@/domain/split/types";
import type { SplitRepository } from "@/repositories/split-repository";

export async function getTracker(
  repo: SplitRepository,
  userId: string,
): Promise<TrackerView> {
  return repo.getTrackerForUser(userId);
}
