export type Platform =
  | "Instagram"
  | "Threads"
  | "X"
  | "Facebook"
  | "LinkedIn"
  | "Other";

export type Status = "Saved" | "Applied" | "Interview" | "Offer" | "Rejected";
export type WorkMode = "Onsite" | "Hybrid" | "Remote";
export type Priority = "High" | "Medium" | "Low";

export type Source = {
  id: string;
  platform: Platform;
  url: string;
  /** Downscaled JPEG data URL. The screenshot is the durable record (ADR 0002). */
  image?: string;
};
export type Event = { id: string; date: string; name: string; note?: string };

export type Application = {
  id: string;
  company: string;
  role: string;
  status: Status;
  sources: Source[];
  events: Event[];
  createdAt: string;
  description?: string;
  requirements?: string;
  workMode?: WorkMode;
  location?: string;
  /** Free text: "15-20 jt", "USD 5k/mo", "negotiable". */
  salary?: string;
  appliedOn?: string;
  priority: Priority;
  dueOn?: string;
  contactName?: string;
  contactEmail?: string;
  notes?: string;
};

export const WORK_MODES: WorkMode[] = ["Onsite", "Hybrid", "Remote"];
export const PRIORITIES: Priority[] = ["High", "Medium", "Low"];

export const STATUSES: Status[] = [
  "Saved",
  "Applied",
  "Interview",
  "Offer",
  "Rejected",
];

export const PLATFORMS: Platform[] = [
  "Instagram",
  "Threads",
  "X",
  "Facebook",
  "LinkedIn",
  "Other",
];

export const STALE_AFTER_DAYS = 30;

/** Days since the last Event, or since capture when there are none. Derived, never stored. */
export function daysSinceLastEvent(app: Application): number {
  const stamps = app.events.map((e) => new Date(e.date).getTime());
  const latest = stamps.length ? Math.max(...stamps) : new Date(app.createdAt).getTime();
  const days = Math.floor((Date.now() - latest) / 86_400_000);
  return Number.isFinite(days) && days >= 0 ? days : 0;
}

/**
 * Whole days until the due date. Negative once it has passed, so the UI can
 * say "overdue by 2 days" instead of showing a stale countdown.
 */
export function daysUntilDue(app: Application): number | null {
  if (!app.dueOn) return null;
  const due = new Date(`${app.dueOn}T23:59:59`).getTime();
  if (!Number.isFinite(due)) return null;
  return Math.ceil((due - Date.now()) / 86_400_000);
}

export function platformOf(url: string): Platform {
  const host = url.toLowerCase();
  if (host.includes("instagram")) return "Instagram";
  if (host.includes("threads")) return "Threads";
  if (host.includes("linkedin")) return "LinkedIn";
  if (host.includes("facebook") || host.includes("fb.")) return "Facebook";
  if (host.includes("x.com") || host.includes("twitter")) return "X";
  return "Other";
}
