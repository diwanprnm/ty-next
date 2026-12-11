"use client";

import { useAuth } from "./AuthProvider";
import Icon from "./Icon";
import Logo from "./Logo";

/** Narrow shell for the two states that have nothing to show yet. */
function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh place-items-center px-4 py-10">
      <div className="card w-full max-w-[420px] px-6 py-8 text-center">{children}</div>
    </div>
  );
}

export default function AuthGate({ children }: { children: React.ReactNode }) {
  const { user, configured, denied, signIn, signOut } = useAuth();

  if (!configured) {
    return (
      <Shell>
        <span className="mx-auto mb-4 grid size-12 place-items-center rounded-[12px] bg-tile-peach text-stale">
          <Icon name="settings" size={22} />
        </span>
        <p className="text-[15px] font-semibold">Supabase is not configured</p>
        <p className="mt-2 text-[13px] leading-[1.6] text-muted">
          Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code> and{" "}
          <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
          <code className="font-mono">.env.local</code>, then restart the dev server.
        </p>
      </Shell>
    );
  }

  if (user === undefined) {
    return (
      <div className="grid min-h-dvh place-items-center px-4">
        <p className="text-[13px] text-muted">Checking your session...</p>
      </div>
    );
  }

  if (user === null) {
    return (
      <div className="grid min-h-dvh place-items-center px-4 py-10">
        <div className="w-full max-w-[300px] text-center">
          <Logo size={200} className="mx-auto shadow-soft" />
          <p className="mt-6 text-[20px] font-bold tracking-tight">TY.Next</p>

          <button
            onClick={signIn}
            className="mt-7 flex w-full items-center justify-center rounded-[10px] bg-brand px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-brand-deep"
          >
            Continue with Google
          </button>

          <p className="mt-3 text-[12px] text-muted">
            Signing in creates the account on first use
          </p>

          {denied && (
            <p
              role="alert"
              className="mt-3 rounded-[10px] border border-[#f6dada] bg-[#fbe9e9] px-3 py-2 text-left text-[12.5px] text-[#9c3535]"
            >
              {denied}
            </p>
          )}
        </div>
      </div>
    );
  }

  return (
    <>
      {children}
      <button
        onClick={signOut}
        className="fixed right-4 bottom-4 rounded-full border border-line bg-card px-3 py-1.5 text-[11px] font-semibold text-muted shadow-soft hover:text-ink"
      >
        Sign out {user.email}
      </button>
    </>
  );
}
