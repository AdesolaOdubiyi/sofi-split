export const CURRENT_USER_ID = "user_1";

export const SEED_USERS = [
  { id: "user_1", name: "Alex Rivera", email: "alex@sofi.example" },
  { id: "user_2", name: "Jordan Lee", email: "jordan@sofi.example" },
  { id: "user_3", name: "Chris Patel", email: "chris@sofi.example" },
  { id: "user_4", name: "Sam Nguyen", email: "sam@sofi.example" },
] as const;

export function getCurrentUserId(): string {
  return CURRENT_USER_ID;
}
