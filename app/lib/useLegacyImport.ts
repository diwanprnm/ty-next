"use client";

import { useEffect, useState } from "react";
import { requireSupabase } from "./supabase";

/**
 * On first load, if this browser still has a pre-Postgres list and the account
 * has no applications yet, copy it over once and park the local copy.
 *
 * Runs only for an empty account, so it can never duplicate rows, and the
 * original localStorage blob is kept under tynext.v1.migrated rather than
 * deleted, because a failed import is worse than a stale key.
 */
export function useLegacyImport() {
  const [state, setState] = useState<"idle" | "running" | "done" | "failed">("idle");

  useEffect(() => {
    const raw = localStorage.getItem("tynext.v1");
    if (!raw) return;

    let cancelled = false;
    setState("running");

    (async () => {
      try {
        const db = requireSupabase();
        const { data: user } = await db.auth.getUser();
        if (!user.user) return;

        const { count } = await db
          .from("applications")
          .select("id", { count: "exact", head: true });
        if (count && count > 0) {
          localStorage.setItem("tynext.v1.migrated", raw);
          localStorage.removeItem("tynext.v1");
          if (!cancelled) setState("done");
          return;
        }

        const apps = JSON.parse(raw) as {
          company: string;
          role: string;
          status: string;
          createdAt: string;
          sources?: { platform: string; url: string; image?: string }[];
          events?: { date: string; name: string; note?: string }[];
        }[];

        for (const app of apps) {
          const { data: row, error } = await db
            .from("applications")
            .insert({
              user_id: user.user.id,
              company: app.company,
              role: app.role,
              status: app.status,
            })
            .select("id")
            .single();
          if (error) throw error;

          if (app.sources?.length) {
            await db.from("sources").insert(
              app.sources.map((s) => ({
                application_id: row.id,
                user_id: user.user!.id,
                platform: s.platform,
                url: s.url,
                image: s.image ?? null,
              })),
            );
          }
          if (app.events?.length) {
            await db.from("events").insert(
              app.events.map((e) => ({
                application_id: row.id,
                user_id: user.user!.id,
                occurred_on: e.date,
                name: e.name,
                note: e.note ?? null,
              })),
            );
          }
        }

        localStorage.setItem("tynext.v1.migrated", raw);
        localStorage.removeItem("tynext.v1");
        if (!cancelled) setState("done");
      } catch {
        if (!cancelled) setState("failed");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}
