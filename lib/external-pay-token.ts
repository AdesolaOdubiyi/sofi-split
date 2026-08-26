/**
 * Demo pay-link token: base64url(splitId + ":" + participantId).
 * Avoids Buffer "base64url" encoding (unsupported in some Node/Electron runtimes).
 */

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  const b64 =
    typeof btoa !== "undefined"
      ? btoa(binary)
      : Buffer.from(bytes).toString("base64");
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlToBytes(token: string): Uint8Array {
  const padded =
    token.replace(/-/g, "+").replace(/_/g, "/") +
    "=".repeat((4 - (token.length % 4)) % 4);
  if (typeof atob !== "undefined") {
    const binary = atob(padded);
    const out = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
    return out;
  }
  return new Uint8Array(Buffer.from(padded, "base64"));
}

function toBase64Url(raw: string): string {
  return bytesToBase64Url(new TextEncoder().encode(raw));
}

function fromBase64Url(token: string): string {
  return new TextDecoder().decode(base64UrlToBytes(token));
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
