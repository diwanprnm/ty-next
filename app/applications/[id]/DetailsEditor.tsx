"use client";

import { useState } from "react";
import {
  Application,
  daysUntilDue,
  PRIORITIES,
  Priority,
  WORK_MODES,
  WorkMode,
} from "../../lib/store";
import { updateDetails } from "../../lib/repo";
import Icon from "../../components/Icon";
import PriorityPill from "./PriorityPill";

/** Long-form field. Shows the empty state as text, never hides the field. */
function Prose({ title, value }: { title: string; value?: string }) {
  return (
    <div className="min-w-0">
      <p className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">{title}</p>
      {value ? (
        <p className="mt-1 line-clamp-[12] whitespace-pre-wrap text-[12.5px] leading-[1.55]">
          {value}
        </p>
      ) : (
        <p className="mt-1 text-[12.5px] text-muted">Nothing written yet.</p>
      )}
    </div>
  );
}

type Draft = {
  workMode: WorkMode | "";
  location: string;
  salary: string;
  appliedOn: string;
  priority: Priority;
  dueOn: string;
  contactName: string;
  contactEmail: string;
  description: string;
  requirements: string;
  notes: string;
};

function draftOf(app: Application): Draft {
  return {
    workMode: app.workMode ?? "",
    location: app.location ?? "",
    salary: app.salary ?? "",
    appliedOn: app.appliedOn ?? "",
    priority: app.priority,
    dueOn: app.dueOn ?? "",
    contactName: app.contactName ?? "",
    contactEmail: app.contactEmail ?? "",
    description: app.description ?? "",
    requirements: app.requirements ?? "",
    notes: app.notes ?? "",
  };
}

/** "in 5 days", "today", "overdue by 3 days". Derived from dueOn, never stored. */
function dueLabel(app: Application) {
  const left = daysUntilDue(app);
  if (left === null) return null;
  if (left === 0) return "Due today";
  if (left < 0) return `Overdue by ${Math.abs(left)} day${Math.abs(left) === 1 ? "" : "s"}`;
  return `${left} day${left === 1 ? "" : "s"} left`;
}

export default function DetailsEditor({
  app,
  onSaved,
}: {
  app: Application;
  onSaved: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState<Draft>(() => draftOf(app));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const left = dueLabel(app);
  const overdue = (daysUntilDue(app) ?? 0) < 0;

  function set<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((d) => ({ ...d, [key]: value }));
  }

  async function save() {
    setSaving(true);
    setError(null);
    try {
      await updateDetails(app.id, {
        workMode: draft.workMode || undefined,
        location: draft.location,
        salary: draft.salary,
        appliedOn: draft.appliedOn,
        priority: draft.priority,
        dueOn: draft.dueOn,
        contactName: draft.contactName,
        contactEmail: draft.contactEmail,
        description: draft.description,
        requirements: draft.requirements,
        notes: draft.notes,
      });
      setEditing(false);
      onSaved();
    } catch (err) {
      setError(err instanceof Error ? err.message : "The details could not be saved.");
    } finally {
      setSaving(false);
    }
  }

  if (!editing) {
    const facts: { label: string; value: string }[] = [
      { label: "Work mode", value: app.workMode ?? "Not stated" },
      { label: "Location", value: app.location ?? "Not stated" },
      { label: "Salary", value: app.salary ?? "Not stated" },
      { label: "Date applied", value: app.appliedOn ?? "Not applied yet" },
      { label: "Due date", value: app.dueOn ?? "No deadline" },
      { label: "Contact", value: app.contactName ?? "No name yet" },
      { label: "Email", value: app.contactEmail ?? "No email yet" },
    ];

    return (
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <PriorityPill priority={app.priority} size="md" />
          {left && (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] font-semibold ${
                overdue
                  ? "border-[#f6dada] bg-[#fbe9e9] text-[#9c3535]"
                  : "border-transparent bg-brand-soft text-brand-deep"
              }`}
            >
              <Icon name="clock" size={12} />
              {left}
            </span>
          )}
        </div>

        <dl className="mt-4 grid gap-x-5 gap-y-3 sm:grid-cols-2 lg:grid-cols-3">
          {facts.map((f) => (
            <div key={f.label} className="min-w-0">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted">
                {f.label}
              </dt>
              <dd
                className={`mt-0.5 truncate text-[13px] ${
                  f.value.startsWith("No ") || f.value.startsWith("Not ")
                    ? "text-muted"
                    : "font-semibold"
                }`}
                title={f.value}
              >
                {f.label === "Email" && app.contactEmail ? (
                  <a
                    href={`mailto:${app.contactEmail}`}
                    className="text-brand underline underline-offset-2"
                  >
                    {app.contactEmail}
                  </a>
                ) : (
                  f.value
                )}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-5 grid gap-4 border-t border-line-soft pt-4 lg:grid-cols-3">
          <Prose title="Job description" value={app.description} />
          <Prose title="Requirements" value={app.requirements} />
          <Prose title="Notes" value={app.notes} />
        </div>

        <button
          onClick={() => {
            setDraft(draftOf(app));
            setEditing(true);
          }}
          className="mt-4 flex items-center gap-1.5 text-[12px] font-semibold text-brand"
        >
          Edit details
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
      className="flex flex-col gap-3"
    >
      <div>
        <label htmlFor="d-workMode" className="mb-1 block text-[11.5px] font-semibold">
          Work mode
        </label>
        <select
          id="d-workMode"
          value={draft.workMode}
          onChange={(e) => set("workMode", e.target.value as WorkMode | "")}
          className="field w-full"
        >
          <option value="">Not stated</option>
          {WORK_MODES.map((w) => (
            <option key={w} value={w}>
              {w}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="d-location" className="mb-1 block text-[11.5px] font-semibold">
          Location
        </label>
        <input
          id="d-location"
          value={draft.location}
          onChange={(e) => set("location", e.target.value)}
          className="field w-full"
        />
      </div>

      <div>
        <label htmlFor="d-salary" className="mb-1 block text-[11.5px] font-semibold">
          Salary
        </label>
        <input
          id="d-salary"
          value={draft.salary}
          onChange={(e) => set("salary", e.target.value)}
          className="field w-full"
        />
      </div>

      <div>
        <label htmlFor="d-priority" className="mb-1 block text-[11.5px] font-semibold">
          Priority
        </label>
        <select
          id="d-priority"
          value={draft.priority}
          onChange={(e) => set("priority", e.target.value as Priority)}
          className="field w-full"
        >
          {PRIORITIES.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="d-appliedOn" className="mb-1 block text-[11.5px] font-semibold">
          Date applied
        </label>
        <input
          id="d-appliedOn"
          type="date"
          value={draft.appliedOn}
          onChange={(e) => set("appliedOn", e.target.value)}
          className="field tnum w-full"
        />
      </div>

      <div>
        <label htmlFor="d-dueOn" className="mb-1 block text-[11.5px] font-semibold">
          Due date
        </label>
        <input
          id="d-dueOn"
          type="date"
          value={draft.dueOn}
          onChange={(e) => set("dueOn", e.target.value)}
          className="field tnum w-full"
        />
      </div>

      <div>
        <label htmlFor="d-contactName" className="mb-1 block text-[11.5px] font-semibold">
          Contact
        </label>
        <input
          id="d-contactName"
          value={draft.contactName}
          onChange={(e) => set("contactName", e.target.value)}
          className="field w-full"
        />
      </div>

      <div>
        <label htmlFor="d-contactEmail" className="mb-1 block text-[11.5px] font-semibold">
          Email
        </label>
        <input
          id="d-contactEmail"
          type="email"
          value={draft.contactEmail}
          onChange={(e) => set("contactEmail", e.target.value)}
          className="field w-full"
        />
      </div>

      <div>
        <label htmlFor="d-description" className="mb-1 block text-[11.5px] font-semibold">
          Job description
        </label>
        <textarea
          id="d-description"
          value={draft.description}
          onChange={(e) => set("description", e.target.value)}
          rows={4}
          className="field w-full resize-y"
        />
      </div>

      <div>
        <label htmlFor="d-requirements" className="mb-1 block text-[11.5px] font-semibold">
          Requirements
        </label>
        <textarea
          id="d-requirements"
          value={draft.requirements}
          onChange={(e) => set("requirements", e.target.value)}
          rows={4}
          className="field w-full resize-y"
        />
      </div>

      <div>
        <label htmlFor="d-notes" className="mb-1 block text-[11.5px] font-semibold">
          Notes
        </label>
        <textarea
          id="d-notes"
          value={draft.notes}
          onChange={(e) => set("notes", e.target.value)}
          rows={2}
          className="field w-full resize-y"
        />
      </div>

      {error && <p className="text-[12px] font-medium text-stale">{error}</p>}

      <div className="flex gap-2">
        <button
          type="submit"
          disabled={saving}
          className="rounded-[9px] bg-brand px-3 py-1.5 text-[12px] font-semibold text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={() => {
            setDraft(draftOf(app));
            setError(null);
            setEditing(false);
          }}
          className="rounded-[9px] border border-line px-3 py-1.5 text-[12px] font-semibold text-muted"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
