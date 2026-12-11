"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  platformOf,
  PLATFORMS,
  Platform,
  PRIORITIES,
  Priority,
  STATUSES,
  Status,
  WORK_MODES,
  WorkMode,
} from "../lib/store";
import { createApplication } from "../lib/repo";
import { compressImage } from "../lib/image";
import Icon from "../components/Icon";

type Phase = "idle" | "saving";

export default function CapturePage() {
  const router = useRouter();
  const params = useSearchParams();
  const heroInput = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState<Status>("Saved");
  const [platform, setPlatform] = useState<Platform>("Other");
  const [workMode, setWorkMode] = useState<WorkMode | "">("");
  const [location, setLocation] = useState("");
  const [salary, setSalary] = useState("");
  const [appliedOn, setAppliedOn] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [dueOn, setDueOn] = useState("");
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [description, setDescription] = useState("");
  const [requirements, setRequirements] = useState("");
  const [notes, setNotes] = useState("");
  const [image, setImage] = useState<string | undefined>();
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState<string | null>(null);
  const [shared, setShared] = useState(false);

  /**
   * Android's share sheet lands here as ?url= (or ?text= when a post shares
   * its body). Nothing on the platform side is readable server-side, so this
   * only fills the fields; the person still names the company.
   */
  useEffect(() => {
    const raw = params.get("url") ?? params.get("text") ?? "";
    const found = raw.match(/https?:\/\/[^\s]+/)?.[0] ?? "";
    if (!found) return;
    setUrl(found);
    setPlatform(platformOf(found));
    setShared(true);
  }, [params]);

  async function pickImage(file: File | undefined) {
    if (!file) return;
    setError(null);
    try {
      setImage(await compressImage(file));
    } catch (err) {
      setImage(undefined);
      setError(err instanceof Error ? err.message : "That image could not be read.");
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!company.trim()) {
      setError("A company name is needed. That is the only required field.");
      return;
    }
    setError(null);
    setPhase("saving");
    try {
      const app = await createApplication({
        company,
        role,
        status,
        url,
        platform,
        image,
        workMode: workMode || undefined,
        location,
        salary,
        appliedOn,
        priority,
        dueOn,
        contactName,
        contactEmail,
        description,
        requirements,
        notes,
      });
      router.push(`/applications/${app.id}`);
    } catch (err) {
      setPhase("idle");
      setError(
        err instanceof Error ? err.message : "The application could not be saved.",
      );
    }
  }

  return (
    <div className="w-full px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6">
        <Link
          href="/"
          className="mb-4 inline-flex items-center gap-1.5 text-[12px] font-semibold text-muted hover:text-brand"
        >
          <span className="rotate-180">
            <Icon name="chevron" size={13} />
          </span>
          Applications
        </Link>
        <h1 className="text-[26px] font-extrabold leading-none tracking-tight">
          Capture an application
        </h1>
        <p className="mt-2 text-[13px] text-muted">
          {shared
            ? "Link filled in from the share sheet. Name the company and save."
            : "Paste the link you saved. Everything else you fill in yourself."}
        </p>
        {shared && (
          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-brand-soft px-2.5 py-1 text-[11.5px] font-semibold text-brand-deep">
            <Icon name="check" size={12} />
            Shared from another app
          </p>
        )}
      </header>

      <form onSubmit={submit} className="card grid gap-5 px-5 py-6 sm:px-7 lg:grid-cols-2">
        <div className="lg:col-span-2">
          <label htmlFor="url" className="mb-1.5 block text-[12px] font-semibold">
            Link
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted">
              <Icon name="link" size={16} />
            </span>
            <input
              id="url"
              type="url"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                setPlatform(platformOf(e.target.value));
              }}
              placeholder="https://"
              className="field w-full pl-9"
            />
          </div>
          <p className="mt-2 rounded-[10px] bg-brand-soft px-3 py-2 text-[12px] text-brand-deep">
            Instagram, Threads, X, Facebook, and LinkedIn block server reads, so the
            screenshot is the durable record. Only the link is filled in automatically.
          </p>
        </div>

        <div className="lg:col-span-2">
          <span className="mb-1.5 block text-[12px] font-semibold">Screenshot</span>
          <input
            ref={heroInput}
            id="hero"
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => pickImage(e.target.files?.[0])}
          />
          {image ? (
            <div className="rounded-[10px] border border-line p-2">
              {/* eslint-disable-next-line @next/next/no-img-element -- data URL, no layout shift to optimise */}
              <img
                src={image}
                alt="Screenshot of the saved post"
                className="max-h-[320px] w-full rounded-[8px] object-cover"
              />
              <div className="mt-2 flex gap-2">
                <label
                  htmlFor="hero"
                  className="rounded-[9px] border border-line px-3 py-1.5 text-[12px] font-semibold text-muted hover:text-ink"
                >
                  Replace
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setImage(undefined);
                    if (heroInput.current) heroInput.current.value = "";
                  }}
                  className="rounded-[9px] border border-line px-3 py-1.5 text-[12px] font-semibold text-stale"
                >
                  Remove
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor="hero"
              className="flex cursor-pointer items-center gap-3 rounded-[10px] border border-dashed border-line px-4 py-5 text-[12.5px] text-muted transition-colors hover:border-brand/50 hover:text-brand"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-brand-soft text-brand">
                <Icon name="image" size={18} />
              </span>
              <span>
                <span className="block font-semibold text-ink">Add a screenshot</span>
                Pick the photo of the post you saved. It gets scaled down to 900px
                before it is uploaded.
              </span>
            </label>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          <div>
            <label htmlFor="company" className="mb-1.5 block text-[12px] font-semibold">
              Company
            </label>
            <input
              id="company"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              required
              className="field w-full"
            />
          </div>
          <div>
            <label htmlFor="role" className="mb-1.5 block text-[12px] font-semibold">
              Role
            </label>
            <input
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="field w-full"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
          <div>
            <label htmlFor="status" className="mb-1.5 block text-[12px] font-semibold">
              Status
            </label>
            <select
              id="status"
              value={status}
              onChange={(e) => setStatus(e.target.value as Status)}
              className="field w-full"
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="platform" className="mb-1.5 block text-[12px] font-semibold">
              Platform
            </label>
            <select
              id="platform"
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
              className="field w-full"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>
        </div>

        <fieldset className="grid gap-4 border-t border-line-soft pt-5 sm:grid-cols-2 lg:col-span-2 lg:grid-cols-4">
          <legend className="mb-3 text-[12px] font-bold uppercase tracking-[0.08em] text-muted">
            Details
          </legend>

          <div>
            <label htmlFor="workMode" className="mb-1.5 block text-[12px] font-semibold">
              Work mode
            </label>
            <select
              id="workMode"
              value={workMode}
              onChange={(e) => setWorkMode(e.target.value as WorkMode | "")}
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
            <label htmlFor="location" className="mb-1.5 block text-[12px] font-semibold">
              Location
            </label>
            <input
              id="location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="Jakarta, or anywhere"
              className="field w-full"
            />
          </div>

          <div>
            <label htmlFor="salary" className="mb-1.5 block text-[12px] font-semibold">
              Salary
            </label>
            <input
              id="salary"
              value={salary}
              onChange={(e) => setSalary(e.target.value)}
              placeholder="15-20 jt, or negotiable"
              className="field w-full"
            />
          </div>

          <div>
            <label htmlFor="priority" className="mb-1.5 block text-[12px] font-semibold">
              Priority
            </label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value as Priority)}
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
            <label htmlFor="appliedOn" className="mb-1.5 block text-[12px] font-semibold">
              Date applied
            </label>
            <input
              id="appliedOn"
              type="date"
              value={appliedOn}
              onChange={(e) => setAppliedOn(e.target.value)}
              className="field tnum w-full"
            />
          </div>

          <div>
            <label htmlFor="dueOn" className="mb-1.5 block text-[12px] font-semibold">
              Due date
            </label>
            <input
              id="dueOn"
              type="date"
              value={dueOn}
              onChange={(e) => setDueOn(e.target.value)}
              className="field tnum w-full"
            />
            <p className="mt-1 text-[11px] text-muted">Days left is counted from this.</p>
          </div>

          <div>
            <label htmlFor="contactName" className="mb-1.5 block text-[12px] font-semibold">
              Contact
            </label>
            <input
              id="contactName"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              placeholder="Recruiter name"
              className="field w-full"
            />
          </div>

          <div>
            <label htmlFor="contactEmail" className="mb-1.5 block text-[12px] font-semibold">
              Email
            </label>
            <input
              id="contactEmail"
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="name@company.com"
              className="field w-full"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="description" className="mb-1.5 block text-[12px] font-semibold">
              Job description
            </label>
            <textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="What the role is, pasted from the posting."
              className="field w-full resize-y"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="requirements" className="mb-1.5 block text-[12px] font-semibold">
              Requirements
            </label>
            <textarea
              id="requirements"
              value={requirements}
              onChange={(e) => setRequirements(e.target.value)}
              rows={4}
              placeholder="Must-haves the posting lists."
              className="field w-full resize-y"
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-4">
            <label htmlFor="notes" className="mb-1.5 block text-[12px] font-semibold">
              Notes
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              placeholder="Why you saved it, who referred you, anything to remember."
              className="field w-full resize-y"
            />
          </div>
        </fieldset>

        {error && (
          <p className="rounded-[10px] border border-[#f6dada] bg-[#fbe9e9] px-3 py-2 text-[12.5px] text-[#9c3535] lg:col-span-2">
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 border-t border-line-soft pt-5 lg:col-span-2">
          <Link
            href="/"
            className="rounded-[10px] border border-line bg-card px-4 py-2.5 text-[13px] font-semibold text-muted transition-colors hover:text-ink"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={phase === "saving"}
            className="rounded-[10px] bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep disabled:opacity-60"
          >
            {phase === "saving" ? "Saving..." : "Save application"}
          </button>
        </div>
      </form>
    </div>
  );
}
