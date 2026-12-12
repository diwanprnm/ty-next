"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Application, Platform, PLATFORMS, PRIORITIES, Priority, Source } from "../lib/store";
import { listApplications } from "../lib/repo";
import { useLegacyImport } from "../lib/useLegacyImport";
import Icon from "../components/Icon";
import CompanyTile from "../components/CompanyTile";
import StatusPill from "../components/StatusPill";
import PriorityPill from "../applications/[id]/PriorityPill";
import ScreenshotButton from "../components/ScreenshotButton";

type Row = { app: Application; source: Source };

export default function SavedPostsPage() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [platform, setPlatform] = useState<Platform | "All">("All");
  const [priority, setPriority] = useState<Priority | "All">("All");
  const migrated = useLegacyImport();

  function load() {
    listApplications()
      .then((apps) =>
        setRows(
          apps
            .flatMap((app) => app.sources.map((source) => ({ app, source })))
            .sort((a, b) => b.app.createdAt.localeCompare(a.app.createdAt)),
        ),
      )
      .catch((err) =>
        setError(err instanceof Error ? err.message : "The saved posts could not be read."),
      );
  }
  useEffect(() => {
    load();
  }, [migrated]);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return (rows ?? []).filter((row) => {
      if (platform !== "All" && row.source.platform !== platform) return false;
      if (priority !== "All" && row.app.priority !== priority) return false;
      if (!needle) return true;
      return (
        row.app.company.toLowerCase().includes(needle) ||
        row.app.role.toLowerCase().includes(needle) ||
        row.source.url.toLowerCase().includes(needle)
      );
    });
  }, [rows, query, platform, priority]);

  const withPhoto = (rows ?? []).filter((r) => r.source.image).length;

  return (
    <div className="w-full px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-[26px] font-extrabold leading-none tracking-tight">
            Saved posts
          </h1>
          <p className="mt-2 text-[13px] text-muted">
            Every link you captured, as a card. {withPhoto} of {rows?.length ?? 0} have a
            screenshot.
          </p>
        </div>
        <Link
          href="/capture"
          className="flex items-center gap-2 rounded-[10px] bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
        >
          <Icon name="plus" size={16} />
          Add a post
        </Link>
      </header>

      {rows !== null && rows.length > 0 && (
        <div className="mb-5 flex flex-wrap items-center gap-2">
          <div className="relative min-w-[180px] flex-1">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
              <Icon name="search" size={16} />
            </span>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Find a company, role, or link"
              aria-label="Find a saved post"
              className="field w-full pl-9"
            />
          </div>
          <label className="sr-only" htmlFor="platform-filter">
            Filter by platform
          </label>
          <select
            id="platform-filter"
            value={platform}
            onChange={(e) => setPlatform(e.target.value as Platform | "All")}
            className="field"
          >
            <option value="All">All platforms</option>
            {PLATFORMS.map((p) => (
              <option key={p} value={p}>
                {p}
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
        </div>
      )}

      {error && (
        <div className="card px-5 py-6">
          <p className="text-[14px] font-medium">{error}</p>
        </div>
      )}

      {rows === null && !error && (
        <p className="card px-5 py-8 text-center text-[13px] text-muted">Reading saved posts...</p>
      )}

      {rows?.length === 0 && (
        <div className="card px-6 py-12 text-center">
          <span className="mx-auto mb-4 grid size-14 place-items-center rounded-[16px] bg-brand-soft text-brand">
            <Icon name="image" size={24} />
          </span>
          <p className="text-[15px] font-bold">No saved posts yet</p>
          <p className="mx-auto mt-1 max-w-[42ch] text-[13px] text-muted">
            A saved post is the link and screenshot you add when capturing an application.
            Add one and its card shows up here.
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

      {rows && rows.length > 0 && visible.length === 0 && (
        <div className="card px-6 py-10 text-center">
          <p className="text-[15px] font-semibold">Nothing matches that</p>
          <p className="mt-1 text-[13px] text-muted">
            {query
              ? `No saved post contains "${query}".`
              : priority !== "All"
                ? `No post has ${priority} priority.`
                : "No post came from this platform."}
          </p>
          <button
            onClick={() => {
              setQuery("");
              setPlatform("All");
              setPriority("All");
            }}
            className="mt-3 text-[13px] font-semibold text-brand underline underline-offset-2"
          >
            Clear filters
          </button>
        </div>
      )}

      {visible.length > 0 && (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {visible.map(({ app, source }) => (
            <li key={source.id} className="card relative flex flex-col overflow-hidden">
              <span className="absolute top-2.5 right-2.5 z-10">
                <ScreenshotButton
                  sourceId={source.id}
                  hasImage={Boolean(source.image)}
                  onSaved={load}
                />
              </span>
              <a
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-[4/3] overflow-hidden bg-tile-sky"
                aria-label={`Open the ${source.platform} post in a new tab`}
              >
                {source.image ? (
                  // eslint-disable-next-line @next/next/no-img-element -- data URL, already downscaled
                  <img
                    src={source.image}
                    alt={`Screenshot of the ${source.platform} post for ${app.company}`}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                  />
                ) : (
                  <span className="grid size-full place-items-center text-brand/55">
                    <Icon name="image" size={30} />
                  </span>
                )}
                <span className="absolute top-2.5 left-2.5 rounded-full bg-white/95 px-2 py-0.5 text-[10.5px] font-bold tracking-tight text-brand-deep">
                  {source.platform}
                </span>
                <span className="absolute right-2.5 bottom-2.5 rounded-full bg-[#111c27]/85 p-1.5 text-white opacity-0 transition-opacity group-hover:opacity-100">
                  <Icon name="external" size={12} />
                </span>
              </a>

              <div className="flex flex-1 flex-col px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <CompanyTile name={app.company || "?"} size="xs" />
                  <Link
                    href={`/applications/${app.id}`}
                    className="min-w-0 truncate text-[13px] font-bold hover:text-brand"
                  >
                    {app.company || "Untitled"}
                  </Link>
                  <StatusPill status={app.status} />
                  {app.priority !== "Medium" && <PriorityPill priority={app.priority} />}
                </div>
                <p className="mt-1 truncate text-[12px] text-muted">
                  {app.role || "No role written down"}
                </p>
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 truncate text-[11px] text-muted hover:text-brand"
                >
                  {source.url}
                </a>
                <Link
                  href={`/applications/${app.id}`}
                  className="mt-2.5 inline-flex items-center gap-1 self-start rounded-full bg-brand-soft px-2.5 py-1 text-[11px] font-semibold text-brand-deep hover:bg-brand/15"
                >
                  Open application
                  <Icon name="chevron" size={11} />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
