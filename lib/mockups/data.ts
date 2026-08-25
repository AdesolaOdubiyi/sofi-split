/** Shared static mock data for SoFi Split UI directions. No backend. */

export type MockPerson = {
  id: string;
  name: string;
  initials: string;
};

export const PEOPLE: Record<string, MockPerson> = {
  alex: { id: "alex", name: "Alex", initials: "AR" },
  jordan: { id: "jordan", name: "Jordan", initials: "JL" },
  chris: { id: "chris", name: "Chris", initials: "CP" },
  maya: { id: "maya", name: "Maya", initials: "MN" },
};

export type MockSplitStatus =
  | "pending"
  | "partial"
  | "settled"
  | "scheduled"
  | "cancelled"
  | "disputed";

export type MockParticipantRow = {
  personId: string;
  owedCents: number;
  paidCents: number;
  status: string;
  paymentMode?: string | null;
};

export type MockActivity = {
  id: string;
  at: string;
  text: string;
};

export type MockSplit = {
  id: string;
  title: string;
  merchant?: string;
  totalCents: number;
  yourShareCents: number;
  owedToYouCents: number;
  youOweCents: number;
  paidCents: number;
  remainingCents: number;
  status: MockSplitStatus;
  dueDate?: string | null;
  receiptImageRef?: string | null;
  note?: string | null;
  isFuture: boolean;
  autoPayCount?: number;
  participants: MockParticipantRow[];
  items?: Array<{
    description: string;
    amountCents: number;
    assignees: string[];
  }>;
  taxCents?: number;
  tipCents?: number;
  activity: MockActivity[];
  category: "owedToYou" | "youOwe" | "scheduled" | "settled" | "cancelledOrDisputed";
  needsAction?: boolean;
  actionLabel?: string;
};

export const MOCK_SPLITS: MockSplit[] = [
  {
    id: "cava",
    title: "Dinner at Cava",
    merchant: "Cava — Midtown",
    totalCents: 18642,
    yourShareCents: 0,
    owedToYouCents: 9342,
    youOweCents: 0,
    paidCents: 4650,
    remainingCents: 9342,
    status: "partial",
    isFuture: false,
    receiptImageRef: "/receipts/cava.png",
    note: "Team dinner after demo day",
    taxCents: 1480,
    tipCents: 2800,
    category: "owedToYou",
    needsAction: false,
    participants: [
      { personId: "jordan", owedCents: 4650, paidCents: 4650, status: "Settled" },
      { personId: "chris", owedCents: 5120, paidCents: 0, status: "Awaiting acceptance" },
      { personId: "maya", owedCents: 4222, paidCents: 0, status: "Awaiting acceptance" },
    ],
    items: [
      { description: "Harissa avocado bowl", amountCents: 1425, assignees: ["jordan"] },
      { description: "Spicy lamb pita", amountCents: 1395, assignees: ["chris"] },
      { description: "Chicken + rice", amountCents: 1345, assignees: ["maya"] },
      { description: "Shared sides", amountCents: 1797, assignees: ["jordan", "chris", "maya"] },
    ],
    activity: [
      { id: "a1", at: "Aug 25, 3:14 PM", text: "Alex created Dinner at Cava for $186.42" },
      { id: "a2", at: "Aug 25, 3:16 PM", text: "Jordan accepted a $46.50 share" },
      { id: "a3", at: "Aug 25, 3:16 PM", text: "Jordan paid $46.50 to Checking" },
      { id: "a4", at: "Aug 25, 3:22 PM", text: "Alex updated Chris's share from $48.00 to $51.20" },
      { id: "a5", at: "Aug 25, 3:22 PM", text: "Chris's previous acceptance was invalidated" },
    ],
  },
  {
    id: "airbnb",
    title: "Airbnb NYC",
    merchant: "SoHo loft",
    totalCents: 120000,
    yourShareCents: 0,
    owedToYouCents: 90000,
    youOweCents: 0,
    paidCents: 0,
    remainingCents: 90000,
    status: "scheduled",
    dueDate: "Oct 15, 2026",
    isFuture: true,
    receiptImageRef: "/receipts/airbnb-nyc.png",
    note: "Weekend trip — split evenly",
    autoPayCount: 1,
    category: "scheduled",
    needsAction: false,
    participants: [
      {
        personId: "jordan",
        owedCents: 30000,
        paidCents: 0,
        status: "Scheduled · Auto-Pay",
        paymentMode: "AUTO_FUTURE",
      },
      {
        personId: "chris",
        owedCents: 30000,
        paidCents: 0,
        status: "Scheduled · Manual",
        paymentMode: "MANUAL_FUTURE",
      },
      {
        personId: "maya",
        owedCents: 30000,
        paidCents: 0,
        status: "Awaiting acceptance",
        paymentMode: null,
      },
    ],
    activity: [
      { id: "b1", at: "Aug 20, 11:02 AM", text: "Alex created Airbnb NYC for $1,200.00 due Oct 15" },
      { id: "b2", at: "Aug 20, 1:40 PM", text: "Jordan accepted $300.00 and enabled Auto-Pay" },
      { id: "b3", at: "Aug 21, 9:15 AM", text: "Chris accepted $300.00 · Pay Later" },
    ],
  },
  {
    id: "coffee",
    title: "Blue Bottle Coffee",
    totalCents: 1840,
    yourShareCents: 0,
    owedToYouCents: 0,
    youOweCents: 0,
    paidCents: 1840,
    remainingCents: 0,
    status: "settled",
    isFuture: false,
    category: "settled",
    participants: [
      { personId: "jordan", owedCents: 920, paidCents: 920, status: "Settled" },
      { personId: "chris", owedCents: 920, paidCents: 920, status: "Settled" },
    ],
    activity: [
      { id: "c1", at: "Aug 18, 8:41 AM", text: "Alex created Blue Bottle Coffee for $18.40" },
      { id: "c2", at: "Aug 18, 8:55 AM", text: "Jordan paid $9.20" },
      { id: "c3", at: "Aug 18, 9:02 AM", text: "Chris paid $9.20 · Split settled" },
    ],
  },
  {
    id: "uber",
    title: "Uber from airport",
    totalCents: 6240,
    yourShareCents: 3120,
    owedToYouCents: 0,
    youOweCents: 3120,
    paidCents: 0,
    remainingCents: 3120,
    status: "pending",
    isFuture: false,
    category: "youOwe",
    needsAction: true,
    actionLabel: "Accept & Pay",
    participants: [
      { personId: "alex", owedCents: 3120, paidCents: 0, status: "Creator · Settled" },
      { personId: "jordan", owedCents: 3120, paidCents: 0, status: "You · Awaiting acceptance" },
    ],
    items: [
      { description: "Airport ride", amountCents: 5400, assignees: ["alex", "jordan"] },
    ],
    taxCents: 0,
    tipCents: 840,
    activity: [
      { id: "d1", at: "Aug 25, 6:10 PM", text: "Alex created Uber from airport for $62.40" },
      { id: "d2", at: "Aug 25, 6:10 PM", text: "Payment request sent to Jordan · $31.20" },
    ],
  },
  {
    id: "cabin",
    title: "Lake Cabin Deposit",
    totalCents: 30000,
    yourShareCents: 15000,
    owedToYouCents: 0,
    youOweCents: 15000,
    paidCents: 0,
    remainingCents: 15000,
    status: "scheduled",
    dueDate: "Sep 20, 2026",
    isFuture: true,
    receiptImageRef: "/receipts/cabin-deposit.png",
    category: "scheduled",
    needsAction: true,
    actionLabel: "Choose payment preference",
    participants: [
      {
        personId: "jordan",
        owedCents: 15000,
        paidCents: 0,
        status: "You · Awaiting acceptance",
      },
      {
        personId: "chris",
        owedCents: 15000,
        paidCents: 0,
        status: "Scheduled · Auto-Pay",
        paymentMode: "AUTO_FUTURE",
      },
    ],
    activity: [
      { id: "e1", at: "Aug 22, 4:05 PM", text: "Alex created Lake Cabin Deposit for $300.00 due Sep 20" },
      { id: "e2", at: "Aug 22, 5:12 PM", text: "Chris accepted $150.00 and enabled Auto-Pay" },
    ],
  },
  {
    id: "cancelled-trip",
    title: "Cancelled — Montauk Weekend",
    totalCents: 80000,
    yourShareCents: 0,
    owedToYouCents: 0,
    youOweCents: 0,
    paidCents: 0,
    remainingCents: 0,
    status: "cancelled",
    dueDate: "Sep 5, 2026",
    isFuture: true,
    category: "cancelledOrDisputed",
    participants: [
      { personId: "jordan", owedCents: 20000, paidCents: 0, status: "Cancelled" },
      { personId: "chris", owedCents: 20000, paidCents: 0, status: "Cancelled" },
      { personId: "maya", owedCents: 20000, paidCents: 0, status: "Cancelled" },
    ],
    activity: [
      { id: "f1", at: "Aug 10, 2:00 PM", text: "Alex created Montauk Weekend for $800.00" },
      { id: "f2", at: "Aug 12, 10:00 AM", text: "Jordan enabled Auto-Pay for $200.00" },
      { id: "f3", at: "Aug 19, 7:30 PM", text: "Alex cancelled the split · Auto-Pay invalidated" },
    ],
  },
];

export function money(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(cents);
  return `${sign}$${(abs / 100).toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function person(id: string): MockPerson {
  return PEOPLE[id] ?? { id, name: id, initials: id.slice(0, 2).toUpperCase() };
}

export const SUMMARY = {
  owedToYouCents: MOCK_SPLITS.filter((s) => s.category === "owedToYou").reduce(
    (n, s) => n + s.owedToYouCents,
    0,
  ),
  youOweCents: MOCK_SPLITS.filter((s) => s.category === "youOwe" || (s.category === "scheduled" && s.youOweCents > 0))
    .reduce((n, s) => n + s.youOweCents, 0),
  scheduledCents: MOCK_SPLITS.filter((s) => s.category === "scheduled").reduce(
    (n, s) => n + (s.owedToYouCents || s.youOweCents || s.remainingCents),
    0,
  ),
  actionCount: MOCK_SPLITS.filter((s) => s.needsAction).length,
};

export const CREATE_DRAFT = {
  title: "Dinner at Cava",
  source: "Transaction · Aug 24",
  totalCents: 18642,
  taxCents: 1480,
  tipCents: 2800,
  note: "Team dinner after demo day",
  items: [
    { description: "Harissa avocado bowl", amountCents: 1425, assignees: ["jordan"] },
    { description: "Spicy lamb pita", amountCents: 1395, assignees: ["chris"] },
    { description: "Chicken + rice", amountCents: 1345, assignees: ["maya"] },
    { description: "Shared sides", amountCents: 1797, assignees: ["jordan", "chris", "maya"] },
  ],
  participants: ["jordan", "chris", "maya"] as const,
  shares: { jordan: 4650, chris: 5120, maya: 4222 },
};
