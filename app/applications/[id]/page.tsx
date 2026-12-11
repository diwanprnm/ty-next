"use client";

import { use, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Application,
  daysSinceLastEvent,
  STATUSES,
  Status,
  STALE_AFTER_DAYS,
} from "../../lib/store";
import { addEvent, deleteApplication, getApplication, setStatus } from "../../lib/repo";
import Icon from "../../components/Icon";
import CompanyTile from "../../components/CompanyTile";
import StatusPill from "../../components/StatusPill";
import DetailsEditor from "./DetailsEditor";

type State =
  | { kind: "loading" }
  | { kind: "missing" }
  | { kind: "error"; message: string }
  | { kind: "ready"; app: Application };

export default function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });
  const [eventDate, setEventDate] = useState(new Date().toISOString().slice(0, 10));
  const [eventName, setEventName] = useState("");
  const [eventNote, setEventNote] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const read = useCallback(async () => {
    try {
      const app = await getApplication(id);
      setState(app ? { kind: "ready", app } : { kind: "missing" });
    } catch (err) {
      setState({
        kind: "error",
        message: err instanceof Error ? err.message : "The application could not be read.",
      });
    }
  }, [id]);

  useEffect(() => {
    read();
  }, [read]);

  async function changeStatus(next: Status) {
    try {
      await setStatus(id, next);
      await read();
    } catch {
      setState({ kind: "error", message: "The status could not be updated." });
    }
  }

  async function submitEvent(e: React.FormEvent) {
    e.preventDefault();
    if (!eventName.trim() || !eventDate) {
      setFormError("An event needs a date and a name.");
      return;
    }
    setFormError(null);
    try {
      await addEvent(id, {
        date: eventDate,
        name: eventName.trim(),
        note: eventNote.trim() || undefined,
      });
      setEventName("");
      setEventNote("");
      await read();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "The event could not be saved.");
    }
  }

  if (state.kind === "loading") {
    return (
      <p className="mx-auto max-w-[1040px] px-4 py-10 text-[13px] text-muted sm:px-8">
        Reading application...
      </p>
    );
  }

  if (state.kind === "error") {
    return (
      <div className="w-full px-4 py-10 sm:px-6">
        <p className="text-[14px] font-medium">{state.message}</p>
        <button onClick={read} className="mt-2 text-[13px] font-semibold text-brand underline">
          Try again
        </button>
      </div>
    );
  }

  if (state.kind === "missing") {
    return (
      <div className="w-full px-4 py-10 sm:px-6">
        <div className="card px-6 py-10 text-center">
          <p className="text-[15px] font-bold">That application is not in this browser</p>
          <p className="mt-1 text-[13px] text-muted">
            It may have been removed, or saved in a different browser.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block text-[13px] font-semibold text-brand underline underline-offset-2"
          >
            Back to applications
          </Link>
        </div>
      </div>
    );
  }

  const { app } = state;
  const days = daysSinceLastEvent(app);
  const stale = days > STALE_AFTER_DAYS;
  const orderedEvents = [...app.events].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="w-full px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted hover:text-brand"
      >
        <span className="rotate-180">
          <Icon name="chevron" size={13} />
        </span>
        Applications
      </Link>

      <section className="card mb-5 flex flex-wrap items-center gap-4 px-5 py-5 sm:px-6">
        <CompanyTile name={app.company || "?"} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-[22px] font-extrabold leading-tight tracking-tight">
              {app.company || "Untitled"}
            </h1>
            <StatusPill status={app.status} />
          </div>
          <p className="mt-0.5 text-[13px] text-muted">
            {app.role || "No role written down"}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-[11.5px] text-muted">
            <Icon name="clock" size={12} />
            Captured {app.createdAt.slice(0, 10)}
          </p>
        </div>
        <div
          className={`flex shrink-0 items-center gap-2 rounded-[12px] px-3.5 py-2.5 ${
            stale ? "bg-tile-peach text-stale" : "bg-brand-soft text-brand-deep"
          }`}
        >
          <Icon name={stale ? "clock" : "check"} size={16} />
          <span className="tnum text-[20px] font-bold leading-none">{days}d</span>
          <span className="text-[11px] font-medium">{stale ? "stale" : "active"}</span>
        </div>
      </section>

      <div className="grid items-start gap-5 lg:grid-cols-[1fr_320px]">
        <div className="flex flex-col gap-5">
          <section className="card px-5 py-5 sm:px-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Details</h2>
            </div>
            <DetailsEditor app={app} onSaved={read} />
          </section>

          <section className="card px-5 py-5 sm:px-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Timeline</h2>
            <span className="tnum rounded-full bg-line-soft px-2 py-0.5 text-[11px] font-semibold text-muted">
              {app.events.length} event{app.events.length === 1 ? "" : "s"}
            </span>
          </div>

          {app.events.length === 0 ? (
            <p className="rounded-[10px] border border-dashed border-line px-4 py-6 text-center text-[12.5px] text-muted">
              Nothing recorded yet. Add the first thing that happened.
            </p>
          ) : (
            <ul className="relative flex flex-col gap-0.5">
              {orderedEvents.map((ev) => (
                <li key={ev.id} className="relative flex gap-3 py-2">
                  <span className="mt-1 flex w-[86px] shrink-0 items-center gap-1.5 text-[11px] font-semibold text-muted tnum">
                    <span className="size-2 shrink-0 rounded-full bg-brand" />
                    {ev.date.slice(5)}
                  </span>
                  <div className="min-w-0 flex-1 rounded-[10px] bg-line-soft/70 px-3 py-1.5">
                    <p className="text-[13px] font-semibold">{ev.name}</p>
                    {ev.note && <p className="text-[12px] text-muted">{ev.note}</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}

          <form onSubmit={submitEvent} className="mt-4 border-t border-line-soft pt-4">
            <div className="flex flex-wrap items-center gap-2">
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                aria-label="Event date"
                className="field tnum"
              />
              <input
                value={eventName}
                onChange={(e) => setEventName(e.target.value)}
                placeholder="Event"
                aria-label="Event name"
                className="field w-[130px]"
              />
              <input
                value={eventNote}
                onChange={(e) => setEventNote(e.target.value)}
                placeholder="Optional note"
                aria-label="Event note"
                className="field min-w-[130px] flex-1"
              />
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-[10px] bg-brand px-3.5 py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-brand-deep"
              >
                <Icon name="plus" size={14} />
                Add
              </button>
            </div>
            {formError && <p className="mt-2 text-[12px] font-medium text-stale">{formError}</p>}
          </form>
        </section>
        </div>

        <div className="flex flex-col gap-5">
          <section className="card px-5 py-5">
            <h2 className="mb-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-muted">
              Status
            </h2>
            <label htmlFor="status" className="sr-only">
              Application status
            </label>
            <select
              id="status"
              value={app.status}
              onChange={(e) => changeStatus(e.target.value as Status)}
              className="field w-full font-semibold"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <p className="mt-2 text-[11.5px] text-muted">
              Any status may follow any other. Nothing is enforced.
            </p>
          </section>

          <section className="card px-5 py-5">
            <h2 className="mb-2.5 text-[13px] font-bold uppercase tracking-[0.08em] text-muted">
              Sources
            </h2>
            {app.sources.length === 0 ? (
              <p className="text-[12.5px] text-muted">No link saved with this one.</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {app.sources.map((s) => (
                  <li key={s.id}>
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2.5 rounded-[10px] border border-line px-3 py-2 transition-colors hover:border-brand/45"
                    >
                      {s.image ? (
                        // eslint-disable-next-line @next/next/no-img-element -- data URL, already downscaled
                        <img
                          src={s.image}
                          alt={`Screenshot of the ${s.platform} post`}
                          loading="lazy"
                          className="size-9 shrink-0 rounded-[7px] object-cover"
                        />
                      ) : (
                        <span className="grid size-7 shrink-0 place-items-center rounded-[8px] bg-brand-soft text-brand">
                          <Icon name="link" size={14} />
                        </span>
                      )}
                      <span className="min-w-0 flex-1">
                        <span className="block text-[12px] font-semibold">{s.platform}</span>
                        <span className="block truncate text-[11px] text-muted">{s.url}</span>
                      </span>
                      <span className="shrink-0 text-muted">
                        <Icon name="external" size={13} />
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card px-5 py-5">
            {!confirmDelete ? (
              <button
                onClick={() => setConfirmDelete(true)}
                className="flex items-center gap-2 text-[12.5px] font-semibold text-stale"
              >
                <Icon name="trash" size={14} />
                Delete this application
              </button>
            ) : (
              <div>
                <p className="text-[12.5px] text-ink">
                  Delete {app.company || "this application"} and its events?
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={async () => {
                      try {
                        await deleteApplication(app.id);
                        router.push("/");
                      } catch {
                        setConfirmDelete(false);
                        setState({
                          kind: "error",
                          message: "The application could not be deleted.",
                        });
                      }
                    }}
                    className="rounded-[9px] bg-stale px-3 py-1.5 text-[12px] font-semibold text-white"
                  >
                    Delete
                  </button>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="rounded-[9px] border border-line px-3 py-1.5 text-[12px] font-semibold text-muted"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
