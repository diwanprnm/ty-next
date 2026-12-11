import { IconName } from "./Icon";

export const NAV: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: "Dashboard", icon: "grid" },
  { href: "/timeline", label: "Timeline", icon: "calendar" },
  { href: "/saved-posts", label: "Saved posts", icon: "bookmark" },
  { href: "/settings", label: "Settings", icon: "settings" },
];
