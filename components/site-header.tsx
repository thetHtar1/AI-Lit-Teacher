"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cx } from "@/lib/cx";
import { useToolkit } from "@/lib/use-toolkit";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/modules", label: "Modules" },
  { href: "/progress", label: "Progress" },
];

function NavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname();
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={cx(
        "rounded-full px-3 py-1.5 text-sm font-semibold",
        active ? "bg-ink text-paper" : "text-ink-soft hover:bg-white hover:text-ink",
      )}
    >
      {label}
    </Link>
  );
}

export function SiteHeader() {
  const { state, ready } = useToolkit();
  const name = state.profile?.displayName;

  return (
    <header className="no-print sticky top-0 z-20 border-b border-line/80 bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group">
          <span className="block font-serif text-xl leading-none text-ink">Fellow Teacher</span>
          <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.16em] text-pine">
            AI toolkit
          </span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <nav aria-label="Primary" className="flex items-center gap-1">
            {LINKS.map((link) => (
              <NavLink key={link.href} href={link.href} label={link.label} />
            ))}
          </nav>
          <Link
            href="/profile"
            className="rounded-full px-3 py-1.5 text-sm font-semibold text-ink-soft hover:bg-white hover:text-ink"
          >
            {ready ? (name ? `Hi, ${name}` : "Add your name") : "Profile"}
          </Link>
        </div>
      </div>
    </header>
  );
}
