"use server";

import { redirect } from "next/navigation";
import { clearCurrentUser, setCurrentUser } from "./auth";

export async function loginAction(formData: FormData): Promise<void> {
  const raw = formData.get("name");
  const name = typeof raw === "string" ? raw.trim() : "";

  if (name.length < 2 || name.length > 40) {
    redirect("/login?error=invalid");
  }

  await setCurrentUser(name);
  redirect("/app/dashboard");
}

export async function logoutAction(): Promise<void> {
  await clearCurrentUser();
  redirect("/");
}
