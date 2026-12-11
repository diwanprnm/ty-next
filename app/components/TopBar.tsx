"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { daysSinceLastEvent, STALE_AFTER_DAYS } from "../lib/store";
import { listApplications } from "../lib/repo";
import Logo from "./Logo";
import { NAV } from "./nav";

export default function TopBar() {
  const pathname = usePathname();
  const [stale, setStale] = useState<number | null>(null);

  useEffect(() => {
    listApplications()
      .then((apps) =>
        setStale(apps.filter((a) => daysSinceLastEvent(a) > STALE_AFTER_DAYS).length),
      )
      .catch(() => setStale(null));
  }, [pathname]);

  return (
    <header className="sticky top-0 z-10 border-b border-line bg-card/95 backdrop-blur sm:hidden">
      <div className="flex items-center gap-2 px-4 py-3">
        <Logo size={28} />
        <Link href="/" className="text-[14px] font-extrabold tracking-tight">
          TY.Next
        </Link>
        <span className="tnum ml-auto rounded-full bg-tile-peach px-2 py-0.5 text-[11px] font-semibold text-stale">
          {stale ?? "--"} stale
        </span>
      </div>
      <nav aria-label="Primary" className="flex gap-1 overflow-x-auto px-3 pb-2">
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[12px] ${
                active
                  ? "bg-brand-soft font-semibold text-brand-deep"
                  : "font-medium text-muted"
              }`}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>
    </header>
  );
}
