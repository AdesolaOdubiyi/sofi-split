"use client";

import type { TrackerView, SplitEvent, PayoutMethod } from "@/domain/split/types";
import type { DemoPersonaId } from "@/infrastructure/auth/current-user";

async function parseJson<T>(res: Response): Promise<T> {
  const data = await res.json();
  if (!res.ok) {
    const message =
      typeof data?.error === "string" ? data.error : `Request failed (${res.status})`;
    throw new Error(message);
  }
  return data as T;
}

export async function fetchTracker(): Promise<TrackerView> {
  const res = await fetch("/api/tracker", { credentials: "include", cache: "no-store" });
  return parseJson(res);
}

export async function fetchSplit(id: string): Promise<SplitEvent> {
  const res = await fetch(`/api/splits/${id}`, {
    credentials: "include",
    cache: "no-store",
  });
  return parseJson(res);
}

export async function createSplitApi(body: unknown): Promise<SplitEvent> {
  const res = await fetch("/api/splits", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson(res);
}

export async function acceptSplitApi(
  id: string,
  body: Record<string, unknown> = {},
): Promise<SplitEvent> {
  const res = await fetch(`/api/splits/${id}/accept`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return parseJson(res);
}

export async function cancelSplitApi(id: string): Promise<SplitEvent> {
  const res = await fetch(`/api/splits/${id}/cancel`, {
    method: "POST",
    credentials: "include",
  });
  return parseJson(res);
}

export async function disableAutopayApi(id: string): Promise<SplitEvent> {
  const res = await fetch(`/api/splits/${id}/disable-autopay`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({}),
  });
  return parseJson(res);
}

export async function setGrowDestinationApi(
  id: string,
  payoutMethod: PayoutMethod,
): Promise<SplitEvent> {
  const res = await fetch(`/api/splits/${id}/grow`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ payoutMethod }),
  });
  return parseJson(res);
}

export async function setDemoPersona(userId: DemoPersonaId): Promise<void> {
  const res = await fetch("/api/demo/persona", {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ userId }),
  });
  await parseJson(res);
}

export type MayaInboxItem = {
  splitId: string;
  title: string;
  note: string | null;
  amountOwedCents: number;
  amountPaidCents: number;
  status: string;
  token: string;
  needsPay: boolean;
};

export async function fetchMayaInbox(): Promise<{ items: MayaInboxItem[] }> {
  const res = await fetch("/api/demo/maya-inbox", {
    credentials: "include",
    cache: "no-store",
  });
  return parseJson(res);
}

export async function resetDemoApi(): Promise<void> {
  const res = await fetch("/api/demo/reset", {
    method: "POST",
    credentials: "include",
  });
  await parseJson(res);
}

export type ExternalPayView = {
  token: string;
  split: {
    id: string;
    title: string;
    note: string | null;
    receiptImageRef: string | null;
    totalAmountCents: number;
    items: SplitEvent["items"];
    status: string;
  };
  participant: {
    id: string;
    externalContactRef: string | null;
    amountOwedCents: number;
    amountPaidCents: number;
    status: string;
  };
};

export async function fetchExternalPay(token: string): Promise<ExternalPayView> {
  const res = await fetch(`/api/external-pay/${token}`, { cache: "no-store" });
  return parseJson(res);
}

export async function payExternalApi(token: string): Promise<{ ok: boolean; splitId: string }> {
  const res = await fetch(`/api/external-pay/${token}/pay`, { method: "POST" });
  return parseJson(res);
}
