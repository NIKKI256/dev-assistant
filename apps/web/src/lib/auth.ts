import { cookies } from "next/headers";

export const USER_COOKIE = "user_name";

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax",
  path: "/",
  maxAge: 60 * 60 * 24 * 30,
} as const;

export async function getCurrentUser(): Promise<string | null> {
  const store = await cookies();
  const value = store.get(USER_COOKIE)?.value;
  return value ? decodeURIComponent(value) : null;
}

export async function setCurrentUser(name: string): Promise<void> {
  const store = await cookies();
  store.set(USER_COOKIE, encodeURIComponent(name), COOKIE_OPTIONS);
}

export async function clearCurrentUser(): Promise<void> {
  const store = await cookies();
  store.delete(USER_COOKIE);
}
