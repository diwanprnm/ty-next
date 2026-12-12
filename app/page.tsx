"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Application,
  daysSinceLastEvent,
  PRIORITIES,
  Priority,
  Status,
  STALE_AFTER_DAYS,
  STATUSES,
} from "./lib/store";
import { listApplications } from "./lib/repo";
import { useLegacyImport } from "./lib/useLegacyImport";
import Icon from "./components/Icon";
import CompanyTile from "./components/CompanyTile";
import StatusPill from "./components/StatusPill";
import PriorityPill from "./applications/[id]/PriorityPill";
import { STATUS_ICON } from "./components/statusIcon";

type State =
  | { kind: "loading" }
  | { kind: "error"; message: string }
  | { kind: "ready"; apps: Application[] };
type Filter = "All" | Status;
type Sort = "recent" | "oldest" | "company";

const CHIPS: Filter[] = ["All", ...STATUSES];

const TILE_BY_STATUS: Record<Status, string> = {
  Saved: "bg-[#eef2f7] text-[#4f6377]",
  Applied: "bg-tile-sky text-[#2f5ea8]",
  Interview: "bg-tile-peach text-[#94620f]",
  Offer: "bg-tile-mint text-[#14724a]",
  Rejected: "bg-[#fbe9e9] text-[#9c3535]",
};

const NO_APPS: Application[] = [];

export default function ApplicationsPage() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [filter, setFilter] = useState<Filter>("All");
  const [priority, setPriority] = useState<Priority | "All">("All");
  const [sort, setSort] = useState<Sort>("recent");
  const [query, setQuery] = useState("");

  const read = useCallback(async () => {
    try {
      setState({ kind: "ready", apps: await listApplications() });
    } catch (err) {
      setState({
        kind: "error",
        message:
          err instanceof Error
            ? err.message
            : "Saved applications could not be read.",
      });
    }
  }, []);

  const migrated = useLegacyImport();

  useEffect(() => {
    read();
  }, [read, migrated]);

  const apps = state.kind === "ready" ? state.apps : NO_APPS;
  const staleCount = apps.filter((a) => daysSinceLastEvent(a) > STALE_AFTER_DAYS).length;

  const counts = useMemo(() => {
    const map = new Map<Filter, number>([["All", apps.length]]);
    for (const s of STATUSES) map.set(s, apps.filter((a) => a.status === s).length);
    return map;
  }, [apps]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const list = apps.filter((a) => {
      if (filter !== "All" && a.status !== filter) return false;
      if (priority !== "All" && a.priority !== priority) return false;
      if (!needle) return true;
      return (
        a.company.toLowerCase().includes(needle) || a.role.toLowerCase().includes(needle)
      );
    });
    return list.sort((a, b) => {
      if (sort === "company") return a.company.localeCompare(b.company);
      const gap = daysSinceLastEvent(a) - daysSinceLastEvent(b);
      return sort === "oldest" ? -gap : gap;
    });
  }, [apps, filter, priority, sort, query]);

  return (
    <div className="w-full px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-[26px] font-extrabold leading-none tracking-tight">
            Applications
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            {state.kind === "ready" ? (
              <>
                <span className="tnum font-semibold text-ink">{apps.length}</span> saved,{" "}
                <span className="tnum font-semibold text-stale">{staleCount}</span> stale
                after {STALE_AFTER_DAYS} days
              </>
            ) : (
              "Loading your applications"
            )}
          </p>
        </div>
        <Link
          href="/capture"
          className="flex items-center gap-2 rounded-[10px] bg-brand px-4 py-2.5 text-[13px] font-semibold text-white shadow-[0_10px_20px_-12px_rgba(11,117,105,0.9)] transition-colors hover:bg-brand-deep"
        >
          <Icon name="plus" size={16} />
          Capture
        </Link>
      </header>

      <div className="mb-5 flex flex-wrap items-center gap-2">
        <div className="relative min-w-[180px] flex-1">
          <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
            <Icon name="search" size={16} />
          </span>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Find a company or role"
            aria-label="Find a company or role"
            className="field w-full pl-9"
          />
        </div>
        <label className="sr-only" htmlFor="status-filter">
          Filter by status
        </label>
        <select
          id="status-filter"
          value={filter}
          onChange={(e) => setFilter(e.target.value as Filter)}
          className="field"
        >
          <option value="All">All statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="priority-filter">
          Filter by priority
        </label>
        <select
          id="priority-filter"
          value={priority}
          onChange={(e) => setPriority(e.target.value as Priority | "All")}
          className="field"
        >
          <option value="All">All priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="sort-by">
          Sort by
        </label>
        <select
          id="sort-by"
          value={sort}
          onChange={(e) => setSort(e.target.value as Sort)}
          className="field"
        >
          <option value="recent">Sort: most recent</option>
          <option value="oldest">Sort: longest idle</option>
          <option value="company">Sort: company name</option>
        </select>
      </div>

      <div className="mb-5 flex gap-2 overflow-x-auto pb-1">
        {CHIPS.map((value) => {
          const active = filter === value;
          return (
            <button
              key={value}
              onClick={() => setFilter(value)}
              aria-pressed={active}
              className={`flex w-[96px] shrink-0 flex-col items-center gap-1.5 rounded-[12px] border px-2 py-2.5 text-[11px] font-semibold transition-colors ${
                active
                  ? "border-brand bg-card text-brand-deep shadow-soft"
                  : "border-line bg-card/70 text-muted hover:border-brand/40"
              }`}
            >
              <span
                className={`grid size-8 place-items-center rounded-[9px] ${
                  value === "All" ? "bg-brand text-white" : TILE_BY_STATUS[value as Status]
                }`}
              >
                <Icon name={value === "All" ? "grid" : STATUS_ICON[value as Status]} size={15} />
              </span>
              <span className="truncate">{value}</span>
              <span className="tnum text-[10px] font-medium text-muted">
                {counts.get(value) ?? 0}
              </span>
            </button>
          );
        })}
      </div>

      {state.kind === "loading" && (
        <p className="rounded-card border border-line bg-card px-5 py-8 text-center text-[13px] text-muted">
          Reading saved applications...
        </p>
      )}

      {state.kind === "error" && (
        <div className="card px-5 py-6">
          <p className="text-[14px] font-medium">{state.message}</p>
          <button
            onClick={() => read()}
            className="mt-2 text-[13px] font-semibold text-brand underline underline-offset-2"
          >
            Try again
          </button>
        </div>
      )}

      {state.kind === "ready" && apps.length === 0 && (
        <div className="card px-6 py-12 text-center">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-[16px] bg-brand-soft text-brand">
            <Icon name="bookmark" size={24} />
          </span>
          <p className="text-[16px] font-bold">No applications yet</p>
          <p className="mx-auto mt-1.5 max-w-[44ch] text-[13px] text-muted">
            Paste a link you saved on Instagram, Threads, or LinkedIn. Each one becomes an
            application with a timeline you add to by hand.
          </p>
          <Link
            href="/capture"
            className="mt-5 inline-flex items-center gap-2 rounded-[10px] bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
          >
            <Icon name="plus" size={16} />
            Capture the first one
          </Link>
        </div>
      )}

      {state.kind === "ready" && apps.length > 0 && visible.length === 0 && (
        <div className="card px-6 py-10 text-center">
          <p className="text-[15px] font-semibold">Nothing matches that</p>
          <p className="mt-1 text-[13px] text-muted">
            {query
              ? `No company or role contains "${query}".`
              : priority !== "All"
                ? `No application has ${priority} priority${filter === "All" ? "" : ` and ${filter} status`}.`
                : "No application has this status."}
          </p>
          <button
            onClick={() => {
              setQuery("");
              setFilter("All");
              setPriority("All");
            }}
            className="mt-3 text-[13px] font-semibold text-brand underline underline-offset-2"
          >
            Clear filters
          </button>
        </div>
      )}

      {visible.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2 2xl:grid-cols-3">
          {visible.map((app) => {
            const days = daysSinceLastEvent(app);
            const stale = days > STALE_AFTER_DAYS;
            return (
              <li key={app.id}>
                <Link
                  href={`/applications/${app.id}`}
                  className="card group flex items-center gap-3.5 px-4 py-3.5 transition-colors hover:border-brand/45 sm:px-5"
                >
                  <CompanyTile name={app.company || "?"} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate text-[15px] font-bold tracking-tight">
                        {app.company || "Untitled"}
                      </p>
                      <StatusPill status={app.status} />
                      {app.priority !== "Medium" && (
                        <PriorityPill priority={app.priority} />
                      )}
                    </div>
                    <div className="mt-0.5 flex items-center gap-2">
                      <p className="min-w-0 truncate text-[12.5px] text-muted">
                        {app.role || "No role written down"}
                      </p>
                      {app.sources[0]?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- data URL, already downscaled
                        <img
                          src={app.sources[0].image}
                          alt=""
                          loading="lazy"
                          className="size-5 shrink-0 rounded-[4px] object-cover ring-1 ring-line"
                        />
                      ) : null}
                      {app.sources.length > 0 && (
                        <span className="inline-flex shrink-0 items-center gap-1 text-[11.5px] text-muted">
                          <Icon name="link" size={12} />
                          {app.sources.length}
                        </span>
                      )}
                    </div>
                  </div>
                  <div
                    className={`flex shrink-0 items-center gap-1 rounded-full px-2 py-1 text-[11px] font-semibold sm:gap-1.5 sm:px-2.5 ${
                      stale ? "bg-tile-peach text-stale" : "bg-brand-soft text-brand-deep"
                    }`}
                  >
                    <Icon name={stale ? "clock" : "check"} size={12} />
                    <span className="tnum">{days}d</span>
                    <span className="hidden font-medium sm:inline">
                      {stale ? "stale" : "active"}
                    </span>
                  </div>
                  <span className="shrink-0 text-muted transition-colors group-hover:text-brand">
                    <Icon name="chevron" size={16} />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
