export type IconName =
  | "grid"
  | "calendar"
  | "settings"
  | "plus"
  | "link"
  | "search"
  | "bell"
  | "chevron"
  | "trash"
  | "external"
  | "clock"
  | "check"
  | "close"
  | "briefcase"
  | "bookmark"
  | "send"
  | "sort"
  | "image"
  | "download"
  | "dot"
  | "hourglass"
  | "flag";

function Shape({ name }: { name: IconName }) {
  switch (name) {
    case "grid":
      return (
        <>
          <rect x="4" y="4" width="6.5" height="6.5" rx="1.8" />
          <rect x="13.5" y="4" width="6.5" height="6.5" rx="1.8" />
          <rect x="4" y="13.5" width="6.5" height="6.5" rx="1.8" />
          <rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.8" />
        </>
      );
    case "calendar":
      return (
        <>
          <rect x="3" y="5" width="18" height="16" rx="3" />
          <path d="M8 3v4M16 3v4M3 10h18" />
        </>
      );
    case "settings":
      return (
        <>
          <path d="M4 8h3M11 8h9M4 16h9M17 16h3" />
          <circle cx="9" cy="8" r="2" />
          <circle cx="15" cy="16" r="2" />
        </>
      );
    case "plus":
      return <path d="M12 5v14M5 12h14" />;
    case "link":
      return (
        <>
          <path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l2-2a4.5 4.5 0 0 0-6.4-6.4l-1 1" />
          <path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-2 2a4.5 4.5 0 0 0 6.4 6.4l1-1" />
        </>
      );
    case "search":
      return (
        <>
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.6-3.6" />
        </>
      );
    case "bell":
      return (
        <>
          <path d="M18 8.5a6 6 0 1 0-12 0c0 6-2.5 8-2.5 8h17S18 14.5 18 8.5Z" />
          <path d="M13.7 20.5a2 2 0 0 1-3.4 0" />
        </>
      );
    case "chevron":
      return <path d="M9 6l6 6-6 6" />;
    case "trash":
      return (
        <>
          <path d="M4 7h16M9.5 7V5h5v2M6.5 7l1 13h9l1-13" />
          <path d="M10.5 11v5M13.5 11v5" />
        </>
      );
    case "external":
      return (
        <>
          <path d="M14 4h6v6M20 4l-9 9" />
          <path d="M18 13.5V19a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5.5" />
        </>
      );
    case "clock":
      return (
        <>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 8v4l3 2" />
        </>
      );
    case "check":
      return <path d="M5 12.5l4.5 4.5L19 7.5" />;
    case "close":
      return <path d="M6 6l12 12M18 6L6 18" />;
    case "briefcase":
      return (
        <>
          <rect x="3" y="7" width="18" height="13" rx="2.5" />
          <path d="M9 7V5.5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1V7" />
        </>
      );
    case "bookmark":
      return <path d="M7 4h10a1 1 0 0 1 1 1v16l-6-4-6 4V5a1 1 0 0 1 1-1Z" />;
    case "send":
      return (
        <>
          <path d="M21.5 2.5 11 13" />
          <path d="M21.5 2.5 14.5 21l-4-8-8-4 19-6.5Z" />
        </>
      );
    case "sort":
      return (
        <>
          <path d="M4 7h12M4 12h9M4 17h6" />
          <path d="M18 6v13M15 16l3 3 3-3" />
        </>
      );
    case "image":
      return (
        <>
          <rect x="3" y="4" width="18" height="16" rx="3" />
          <circle cx="8.5" cy="9.5" r="1.6" />
          <path d="M4 17.5l4.8-4.6a1.6 1.6 0 0 1 2.2 0L16 17.5M14.5 14l1.8-1.7a1.6 1.6 0 0 1 2.2 0L21 14.6" />
        </>
      );
    case "download":
      return (
        <>
          <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5" />
          <path d="M5 19h14" />
        </>
      );
    case "dot":
      return <circle cx="12" cy="12" r="4.5" fill="currentColor" stroke="none" />;
    case "hourglass":
      return (
        <>
          <path d="M7 3h10M7 21h10" />
          <path d="M7 3c0 5 5 6.5 5 9s-5 4-5 9M17 3c0 5-5 6.5-5 9s5 4 5 9" />
        </>
      );
    case "flag":
      return (
        <>
          <path d="M6 21V4" />
          <path d="M6 4h11l-2.5 4.5L17 13H6" />
        </>
      );
  }
}

export default function Icon({
  name,
  size = 18,
  className = "",
}: {
  name: IconName;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <Shape name={name} />
    </svg>
  );
}
