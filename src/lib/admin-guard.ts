import "server-only";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, sessionToken } from "./admin-auth";

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const cookie = store.get(ADMIN_COOKIE)?.value;
  if (!cookie) return false;
  const expected = await sessionToken(process.env.ADMIN_PASSWORD ?? "");
  return cookie === expected;
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    throw new Error("Unauthorized");
  }
}
