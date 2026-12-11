"use client";

import { useEffect, useState } from "react";
import Icon from "./Icon";

type BipEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };
type NavStandalone = Navigator & { standalone?: boolean };

/**
 * Floating install button, shown only when the browser has actually offered an
 * install. Clicking it opens the install dialog; there is no other way to
 * install a web app, so there is no tutorial fallback to fall back to.
 *
 * Hidden when: already running standalone (installed), the browser has not
 * offered an install (iOS, headless, or prerequisites unmet), or dismissed.
 */
export default function InstallPrompt() {
  const [deferred, setDeferred] = useState<BipEvent | null>(null);
  const [installed, setInstalled] = useState(true); // assume installed until known
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (navigator as NavStandalone).standalone === true;
    setInstalled(standalone);

    const onPrompt = (event: Event) => {
      event.preventDefault();
      setDeferred(event as BipEvent);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferred(null);
    };

    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  if (installed || dismissed || !deferred) return null;

  async function install() {
    if (!deferred) return;
    await deferred.prompt();
    const { outcome } = await deferred.userChoice;
    setDeferred(null);
    if (outcome === "accepted") setInstalled(true);
  }

  return (
    <div className="fixed right-4 bottom-20 z-20 flex items-center gap-1 rounded-full border border-line bg-card py-1 pr-1 pl-3 shadow-soft sm:bottom-16">
      <button
        onClick={install}
        className="flex items-center gap-1.5 py-1 text-[12px] font-semibold text-brand-deep"
      >
        <Icon name="download" size={14} />
        Install app
      </button>
      <button
        onClick={() => setDismissed(true)}
        aria-label="Hide the install button"
        className="grid size-6 place-items-center rounded-full text-muted hover:bg-line-soft"
      >
        <Icon name="close" size={12} />
      </button>
    </div>
  );
}
