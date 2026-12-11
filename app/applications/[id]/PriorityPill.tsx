import { Priority } from "../../lib/store";

/**
 * Priority is a triage signal, so it gets colour: rust for act now, amber for
 * soon, slate for whenever. Contrast checked against each own background
 * (High 6.03, Medium 5.97, Low 5.52), and the word is always spelled out, so
 * colour is never the only cue.
 */
const STYLE: Record<Priority, string> = {
  High: "bg-[#fbe9e9] text-[#9c3535] border-[#f6dada]",
  Medium: "bg-tile-peach text-stale border-[#f8e6c8]",
  Low: "bg-[#eef2f7] text-[#4f6377] border-[#e1e9f2]",
};

export default function PriorityPill({
  priority,
  size = "sm",
}: {
  priority: Priority;
  size?: "sm" | "md";
}) {
  const pad = size === "md" ? "px-2.5 py-1 text-[12px]" : "px-2 py-0.5 text-[11px]";
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-semibold ${pad} ${STYLE[priority]}`}
    >
      <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
      {priority} priority
    </span>
  );
}
