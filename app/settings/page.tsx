"use client";

import { useEffect, useState } from "react";
import { STALE_AFTER_DAYS } from "../lib/store";
import { countApplications, deleteAllApplications } from "../lib/repo";
import Icon from "../components/Icon";

function Row({
  icon,
  title,
  children,
}: {
  icon: Parameters<typeof Icon>[0]["name"];
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="flex gap-3.5 px-5 py-4 sm:px-6">
      <span className="grid size-9 shrink-0 place-items-center rounded-[10px] bg-brand-soft text-brand">
        <Icon name={icon} size={17} />
      </span>
      <div className="min-w-0">
        <h2 className="text-[13.5px] font-bold">{title}</h2>
        <div className="mt-1 text-[12.5px] text-muted">{children}</div>
      </div>
    </section>
  );
}

export default function SettingsPage() {
  const [count, setCount] = useState<number | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    countApplications()
      .then(setCount)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "The count could not be read."),
      );
  }, []);

  async function removeAll() {
    setError(null);
    try {
      await deleteAllApplications();
      setCount(0);
      setConfirming(false);
      setDone(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Nothing was deleted.");
    }
  }

  return (
    <div className="w-full px-4 py-6 sm:px-6 sm:py-8">
      <header className="mb-6">
        <h1 className="text-[26px] font-extrabold leading-none tracking-tight">Settings</h1>
        <p className="mt-2 text-[13px] text-muted">Your account, your rows, nothing shared.</p>
      </header>

      <div className="card divide-y divide-line-soft">
        <Row icon="bookmark" title="Where your data lives">
          Rows live in Postgres behind your account. Row level security means the database
          itself refuses to return anyone else&apos;s applications, not the app code.
        </Row>
        <Row icon="clock" title="Staleness">
          An application goes stale after {STALE_AFTER_DAYS} days without an event. It is
          calculated when a list is read, never stored.
        </Row>
        <Row icon="briefcase" title="Saved applications">
          <span className="tnum font-semibold text-ink">{count ?? "--"}</span> in your
          account.

          <div className="mt-3">
            {!confirming && (
              <button
                onClick={() => {
                  setConfirming(true);
                  setDone(false);
                }}
                className="flex items-center gap-2 rounded-[9px] border border-line px-3 py-1.5 text-[12px] font-semibold text-stale transition-colors hover:border-stale/40"
              >
                <Icon name="trash" size={13} />
                Delete all applications
              </button>
            )}

            {confirming && (
              <div className="rounded-[10px] border border-[#f6dada] bg-[#fbe9e9] px-3 py-2.5">
                <p className="text-[12.5px] text-[#9c3535]">
                  This removes every application, source, and event in your account. It
                  cannot be undone.
                </p>
                <div className="mt-2.5 flex gap-2">
                  <button
                    onClick={removeAll}
                    className="rounded-[9px] bg-[#9c3535] px-3 py-1.5 text-[12px] font-semibold text-white"
                  >
                    Yes, delete everything
                  </button>
                  <button
                    onClick={() => setConfirming(false)}
                    className="rounded-[9px] border border-line bg-card px-3 py-1.5 text-[12px] font-semibold text-ink"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {done && (
              <p className="mt-2 flex items-center gap-1.5 text-[12px] font-semibold text-brand">
                <Icon name="check" size={13} />
                All applications removed.
              </p>
            )}

            {error && (
              <p className="mt-2 rounded-[9px] border border-[#f6dada] bg-[#fbe9e9] px-3 py-1.5 text-[12px] text-[#9c3535]">
                {error}
              </p>
            )}
          </div>
        </Row>
      </div>
    </div>
  );
}
