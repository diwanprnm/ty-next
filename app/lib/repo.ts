import { requireSupabase } from "./supabase";
import {
  Application,
  Event,
  Platform,
  Priority,
  Source,
  Status,
  WorkMode,
} from "./store";

type Row = {
  id: string;
  company: string;
  role: string;
  status: Status;
  created_at: string;
  description: string | null;
  requirements: string | null;
  work_mode: WorkMode | null;
  location: string | null;
  salary: string | null;
  applied_on: string | null;
  priority: Priority;
  due_on: string | null;
  contact_name: string | null;
  contact_email: string | null;
  notes: string | null;
  sources: { id: string; platform: Platform; url: string; image: string | null }[];
  events: { id: string; occurred_on: string; name: string; note: string | null }[];
};

const SELECT =
  "id,company,role,status,created_at,description,requirements,work_mode,location,salary,applied_on,priority,due_on,contact_name,contact_email,notes,sources(*),events(*)";

function toApplication(row: Row): Application {
  return {
    id: row.id,
    company: row.company,
    role: row.role,
    status: row.status,
    createdAt: row.created_at,
    description: row.description ?? undefined,
    requirements: row.requirements ?? undefined,
    workMode: row.work_mode ?? undefined,
    location: row.location ?? undefined,
    salary: row.salary ?? undefined,
    appliedOn: row.applied_on ?? undefined,
    priority: row.priority,
    dueOn: row.due_on ?? undefined,
    contactName: row.contact_name ?? undefined,
    contactEmail: row.contact_email ?? undefined,
    notes: row.notes ?? undefined,
    sources: row.sources.map(
      (s): Source => ({
        id: s.id,
        platform: s.platform,
        url: s.url,
        image: s.image ?? undefined,
      }),
    ),
    events: row.events.map(
      (e): Event => ({
        id: e.id,
        date: e.occurred_on,
        name: e.name,
        note: e.note ?? undefined,
      }),
    ),
  };
}

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export async function listApplications(): Promise<Application[]> {
  const { data, error } = await requireSupabase()
    .from("applications")
    .select(SELECT)
    .order("created_at", { ascending: false });
  fail(error);
  return ((data ?? []) as Row[]).map(toApplication);
}

export async function getApplication(id: string): Promise<Application | null> {
  const { data, error } = await requireSupabase()
    .from("applications")
    .select(SELECT)
    .eq("id", id)
    .maybeSingle();
  fail(error);
  return data ? toApplication(data as Row) : null;
}

export type ApplicationInput = {
  company: string;
  role: string;
  status: Status;
  url?: string;
  platform?: Platform;
  image?: string;
  description?: string;
  requirements?: string;
  workMode?: WorkMode;
  location?: string;
  salary?: string;
  appliedOn?: string;
  priority: Priority;
  dueOn?: string;
  contactName?: string;
  contactEmail?: string;
  notes?: string;
};

/** Blank strings become null so an empty field stays empty in the database. */
function text(value: string | undefined) {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export async function createApplication(input: ApplicationInput): Promise<Application> {
  const db = requireSupabase();
  const { data: user, error: userError } = await db.auth.getUser();
  fail(userError);
  if (!user.user) throw new Error("Sign in first.");

  const { data: inserted, error } = await db
    .from("applications")
    .insert({
      user_id: user.user.id,
      company: input.company.trim(),
      role: input.role.trim(),
      status: input.status,
      description: text(input.description),
      requirements: text(input.requirements),
      work_mode: input.workMode ?? null,
      location: text(input.location),
      salary: text(input.salary),
      applied_on: input.appliedOn || null,
      priority: input.priority,
      due_on: input.dueOn || null,
      contact_name: text(input.contactName),
      contact_email: text(input.contactEmail),
      notes: text(input.notes),
    })
    .select("id")
    .single();
  fail(error);
  if (!inserted) throw new Error("The application was not created.");

  const url = input.url?.trim();
  if (url) {
    const { error: sourceError } = await db.from("sources").insert({
      application_id: inserted.id,
      user_id: user.user.id,
      platform: input.platform ?? "Other",
      url,
      image: input.image ?? null,
    });
    if (sourceError) {
      await db.from("applications").delete().eq("id", inserted.id);
      throw new Error(sourceError.message);
    }
  }

  const created = await getApplication(inserted.id);
  if (!created) throw new Error("The application was saved but could not be read back.");
  return created;
}

export async function setStatus(id: string, status: Status) {
  const { error } = await requireSupabase()
    .from("applications")
    .update({ status })
    .eq("id", id);
  fail(error);
}

/** Partial update of the posting details. Only the keys given are written. */
export async function updateDetails(id: string, patch: Partial<Omit<ApplicationInput, "url" | "platform" | "image" | "status">>) {
  const row: Record<string, unknown> = {};
  if (patch.description !== undefined) row.description = text(patch.description);
  if (patch.requirements !== undefined) row.requirements = text(patch.requirements);
  if (patch.workMode !== undefined) row.work_mode = patch.workMode ?? null;
  if (patch.location !== undefined) row.location = text(patch.location);
  if (patch.salary !== undefined) row.salary = text(patch.salary);
  if (patch.appliedOn !== undefined) row.applied_on = patch.appliedOn || null;
  if (patch.priority !== undefined) row.priority = patch.priority;
  if (patch.dueOn !== undefined) row.due_on = patch.dueOn || null;
  if (patch.contactName !== undefined) row.contact_name = text(patch.contactName);
  if (patch.contactEmail !== undefined) row.contact_email = text(patch.contactEmail);
  if (patch.notes !== undefined) row.notes = text(patch.notes);
  if (Object.keys(row).length === 0) return;

  const { error } = await requireSupabase()
    .from("applications")
    .update(row)
    .eq("id", id);
  fail(error);
}

/** Replace the screenshot of one saved post. RLS limits this to your own rows. */
export async function setSourceImage(sourceId: string, image: string | null) {
  const { error } = await requireSupabase()
    .from("sources")
    .update({ image })
    .eq("id", sourceId);
  fail(error);
}

export async function addEvent(
  applicationId: string,
  input: { date: string; name: string; note?: string },
) {
  const db = requireSupabase();
  const { data: user, error: userError } = await db.auth.getUser();
  fail(userError);
  if (!user.user) throw new Error("Sign in first.");

  const { error } = await db.from("events").insert({
    application_id: applicationId,
    user_id: user.user.id,
    occurred_on: input.date,
    name: input.name,
    note: input.note ?? null,
  });
  fail(error);
}

export async function deleteApplication(id: string) {
  const { error } = await requireSupabase().from("applications").delete().eq("id", id);
  fail(error);
}

/** RLS limits this delete to the caller's own rows. */
export async function deleteAllApplications() {
  const db = requireSupabase();
  const { data: user, error: userError } = await db.auth.getUser();
  fail(userError);
  if (!user.user) throw new Error("Sign in first.");
  const { error } = await db.from("applications").delete().eq("user_id", user.user.id);
  fail(error);
}

export async function countApplications(): Promise<number> {
  const { count, error } = await requireSupabase()
    .from("applications")
    .select("id", { count: "exact", head: true });
  fail(error);
  return count ?? 0;
}
