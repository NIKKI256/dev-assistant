import { Suspense } from "react";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { logoutAction } from "@/lib/auth-actions";

const NAV_LINKS = [
  { href: "/", label: "Главная" },
  { href: "/topics", label: "Темы" },
  { href: "/learn", label: "Теория" },
  { href: "/search", label: "Поиск" },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b border-[color:var(--border)] bg-[color:var(--background)]">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="font-semibold tracking-tight">
          AI Interview Trainer
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
            >
              {link.label}
            </Link>
          ))}
          <Suspense fallback={<AuthSlotFallback />}>
            <AuthSlot />
          </Suspense>
        </nav>
      </div>
    </header>
  );
}

function AuthSlotFallback() {
  return <span className="h-8 w-20 rounded-full bg-[color:var(--card)]" />;
}

async function AuthSlot() {
  const name = await getCurrentUser();

  if (!name) {
    return (
      <Link
        href="/login"
        className="inline-flex h-8 items-center rounded-full border border-[color:var(--border)] px-3 text-xs font-medium transition-colors hover:bg-[color:var(--card)]"
      >
        Войти
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/app/dashboard"
        className="text-[color:var(--muted)] transition-colors hover:text-[color:var(--foreground)]"
      >
        Привет, {name}
      </Link>
      <form action={logoutAction}>
        <button
          type="submit"
          className="inline-flex h-8 items-center rounded-full border border-[color:var(--border)] px-3 text-xs font-medium transition-colors hover:bg-[color:var(--card)]"
        >
          Выйти
        </button>
      </form>
    </div>
  );
}
