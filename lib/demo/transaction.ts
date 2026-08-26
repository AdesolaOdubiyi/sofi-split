/** Controlled freeform demo transaction + future template for Split create. */

export const EXTERNAL_CONTACT_REF = "ext:maya";
export const EXTERNAL_CONTACT_NAME = "Maya (not on SoFi)";

/**
 * Alex already paid this bill. Participants (Jordan + Maya) owe their shares.
 * Item subtotal + tax + tip === totalCents.
 */
export const DEMO_TRANSACTION = {
  id: "txn_cava_demo",
  merchant: "Cava — Midtown",
  title: "Dinner at Cava",
  totalCents: 18642,
  taxCents: 1420,
  tipCents: 2800,
  note: "Team dinner · tip included",
  receiptImageRef: "/receipts/cava.png",
  items: [
    {
      id: "item_bowl",
      description: "Spicy chicken bowl",
      amountCents: 1395,
      defaultAssignees: ["user_2"] as string[],
    },
    {
      id: "item_pita",
      description: "Spicy lamb pita",
      amountCents: 1395,
      defaultAssignees: [EXTERNAL_CONTACT_REF] as string[],
    },
    {
      id: "item_falafel",
      description: "Falafel plate",
      amountCents: 1295,
      defaultAssignees: ["user_2"] as string[],
    },
    {
      id: "item_sides",
      description: "Shared sides + drinks",
      amountCents: 10337,
      defaultAssignees: ["user_2", EXTERNAL_CONTACT_REF] as string[],
    },
  ],
} as const;

/**
 * Alex is booking this trip alongside Jordan and Maya, so Alex owes a share
 * too — unlike the immediate Cava split, nobody has paid yet.
 */
export const DEMO_FUTURE = {
  title: "Airbnb NYC weekend",
  totalCents: 90000,
  dueDateIso: "2026-10-15T17:00:00.000Z",
  note: "SoHo loft — split evenly, 3 ways",
  receiptImageRef: "/receipts/airbnb-nyc.png",
  shareCentsEach: 30000,
} as const;

export const DEMO_FRIENDS = [
  { key: "user_2", userId: "user_2" as string | null, externalContactRef: null as string | null, name: "Jordan Lee", initials: "JL", sofi: true, isYou: false },
  {
    key: EXTERNAL_CONTACT_REF,
    userId: null as string | null,
    externalContactRef: EXTERNAL_CONTACT_REF,
    name: EXTERNAL_CONTACT_NAME,
    initials: "MN",
    sofi: false,
    isYou: false,
  },
] as const;

/** Future-split creator (Alex) also owes a share, alongside Jordan + Maya. */
export const DEMO_FUTURE_PARTICIPANTS = [
  { key: "user_1", userId: "user_1" as string | null, externalContactRef: null as string | null, name: "Alex Rivera", initials: "AR", sofi: true, isYou: true },
  ...DEMO_FRIENDS,
] as const;

export function money(cents: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}
