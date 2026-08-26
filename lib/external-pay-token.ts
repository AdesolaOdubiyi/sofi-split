/**
 * Demo-only token for external pay links.
 * Format: base64url(splitId + ":" + participantId)
 * Works in Node and the browser.
 */

function toBase64Url(raw: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(raw, "utf8").toString("base64url");
  }
  const bytes = new TextEncoder().encode(raw);
  let binary = "";
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(token: string): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(token, "base64url").toString("utf8");
  }
  const padded = token.replace(/-/g, "+").replace(/_/g, "/");
  const pad = padded.length % 4 === 0 ? "" : "=".repeat(4 - (padded.length % 4));
  const binary = atob(padded + pad);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function encodeExternalPayToken(
  splitId: string,
  participantId: string,
): string {
  return toBase64Url(`${splitId}:${participantId}`);
}

export function decodeExternalPayToken(
  token: string,
): { splitId: string; participantId: string } | null {
  try {
    const raw = fromBase64Url(token);
    const idx = raw.indexOf(":");
    if (idx <= 0) return null;
    const splitId = raw.slice(0, idx);
    const participantId = raw.slice(idx + 1);
    if (!splitId || !participantId) return null;
    return { splitId, participantId };
  } catch {
    return null;
  }
}
