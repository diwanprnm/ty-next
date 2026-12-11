"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Application, STALE_AFTER_DAYS } from "../lib/store";
import { listApplications } from "../lib/repo";
import { useLegacyImport } from "../lib/useLegacyImport";
import Icon from "../components/Icon";
import CompanyTile from "../components/CompanyTile";
import StatusPill from "../components/StatusPill";

type Row = { app: Application; date: string; name: string; note?: string };

export default function TimelinePage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const migrated = useLegacyImport();

  useEffect(() => {
    listApplications()
      .then((apps) =>
        setRows(
          apps
            .flatMap((app) =>
              app.events.map((ev) => ({ app, date: ev.date, name: ev.name, note: ev.note })),
            )
            .sort((a, b) => b.date.localeCompare(a.date)),
        ),
      )
      .catch((err) =>
        setError(err instanceof Error ? err.message : "The events could not be read."),
      );
  }, [migrated]);

  return (
    <div className="w-full px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold leading-none tracking-tight">Timeline</h1>
          <p className="mt-2 text-[13px] text-muted">
            Every event across all applications, newest first.
          </p>
        </div>
        <span className="tnum rounded-full bg-card px-3 py-1.5 text-[12px] font-semibold text-muted ring-1 ring-line">
          {rows === null ? "--" : rows.length} event{rows?.length === 1 ? "" : "s"}
        </span>
      </header>

      {error && (
        <div className="card px-5 py-6">
          <p className="text-[14px] font-medium">{error}</p>
        </div>
      )}

      {!error && rows === null && (
        <p className="card px-5 py-8 text-center text-[13px] text-muted">Reading events...</p>
      )}

      {rows?.length === 0 && (
        <div className="card px-6 py-12 text-center">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-[16px] bg-brand-soft text-brand">
            <Icon name="calendar" size={24} />
          </span>
          <p className="text-[15px] font-bold">No events recorded yet</p>
          <p className="mx-auto mt-1 max-w-[42ch] text-[13px] text-muted">
            Open an application and add the first thing that happened. Staleness is counted
            from the newest event.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-[13px] font-semibold text-brand underline underline-offset-2"
          >
            Go to applications
          </Link>
        </div>
      )}

      {rows && rows.length > 0 && (
        <ul className="card flex flex-col divide-y divide-line-soft px-2 py-2 sm:px-3">
          {rows.map((row, i) => (
            <li key={`${row.app.id}-${row.date}-${i}`} className="flex items-center gap-3 py-2.5">
              <span className="tnum w-[62px] shrink-0 text-[11px] font-semibold text-muted">
                {row.date.slice(5)}
              </span>
              <CompanyTile name={row.app.company || "?"} size="sm" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="truncate text-[13.5px] font-semibold">{row.name}</span>
                  <StatusPill status={row.app.status} />
                </div>
                <Link
                  href={`/applications/${row.app.id}`}
                  className="block truncate text-[11.5px] text-muted hover:text-brand"
                >
                  {row.app.company || "Untitled"}
                  {row.note ? ` · ${row.note}` : ""}
                </Link>
              </div>
              <Link
                href={`/applications/${row.app.id}`}
                aria-label={`Open ${row.app.company || "application"}`}
                className="shrink-0 text-muted hover:text-brand"
              >
                <Icon name="chevron" size={15} />
              </Link>
            </li>
          ))}
        </ul>
      )}

      {rows && rows.length > 0 && (
        <p className="mt-4 text-[11.5px] text-muted">
          An application goes stale after {STALE_AFTER_DAYS} days without an event.
        </p>
      )}
    </div>
  );
}
