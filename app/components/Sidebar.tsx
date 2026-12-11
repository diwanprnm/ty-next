"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Application,
  daysSinceLastEvent,
  STALE_AFTER_DAYS,
} from "../lib/store";
import { listApplications } from "../lib/repo";
import Icon from "./Icon";
import Logo from "./Logo";
import CompanyTile from "./CompanyTile";
import { NAV } from "./nav";

export default function Sidebar() {
  const pathname = usePathname();
  const [apps, setApps] = useState<Application[] | null>(null);

  useEffect(() => {
    listApplications()
      .then(setApps)
      .catch(() => setApps([]));
  }, [pathname]);

  const stale = apps?.filter((a) => daysSinceLastEvent(a) > STALE_AFTER_DAYS).length;

  return (
    <aside className="sticky top-0 hidden h-screen w-[228px] shrink-0 flex-col bg-linear-to-b from-brand to-brand-deep px-4 py-6 text-white sm:flex">
      <Link href="/" className="mb-8 flex items-center gap-3 px-1">
        <Logo size={40} />
        <span className="min-w-0">
          <span className="block text-[17px] font-extrabold leading-[1.1] tracking-tight">
            TY.Next
          </span>
          <span className="block text-[12px] leading-[1.3] text-white/90">
            Jobtracker
          </span>
        </span>
      </Link>

      <p className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90">
        Main
      </p>
      <nav aria-label="Primary" className="flex flex-col gap-0.5">
        {NAV.map((item) => {
          const active =
            item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-2.5 rounded-[9px] px-2.5 py-2 text-[13px] transition-colors ${
                active
                  ? "bg-white font-semibold text-brand-deep shadow-sm"
                  : "font-medium text-white/90 hover:bg-white/15"
              }`}
            >
              <Icon name={item.icon} size={17} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/capture"
        className="mt-4 flex items-center justify-center gap-2 rounded-[9px] bg-white/14 px-3 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-white/22"
      >
        <Icon name="plus" size={16} />
        Capture a link
      </Link>

      <div className="mt-7 flex items-end justify-between px-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/90">
          Applications
        </p>
        <span className="text-[10px] text-white/90">{apps?.length ?? "--"}</span>
      </div>
      <ul className="mt-2 flex flex-col gap-0.5 overflow-y-auto">
        {(apps ?? []).slice(0, 6).map((app) => (
          <li key={app.id}>
            <Link
              href={`/applications/${app.id}`}
              className="flex items-center gap-2.5 rounded-[9px] px-2 py-1.5 text-[12px] text-white/90 transition-colors hover:bg-white/15"
            >
              <CompanyTile name={app.company || "?"} size="xs" />
              <span className="truncate">{app.company || "Untitled"}</span>
            </Link>
          </li>
        ))}
        {apps?.length === 0 && (
          <li className="px-2 py-1.5 text-[11px] text-white/90">Nothing captured yet.</li>
        )}
      </ul>

      <div className="mt-auto flex items-center justify-between border-t border-white/15 px-2 pt-3 text-[11px] text-white/90">
        <span>Stale, 30d or more</span>
        <span className="tnum rounded-full bg-white/14 px-2 py-0.5 font-semibold text-white">
          {stale ?? "--"}
        </span>
      </div>
    </aside>
  );
}
