// Edge-safe helpers (no next/headers import) — used by middleware too.
export const ADMIN_COOKIE = "admin_session";

export async function sessionToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`atelier:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
