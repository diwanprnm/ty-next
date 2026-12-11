import { Status } from "../lib/store";
import { IconName } from "./Icon";

/**
 * One glyph per status, so a row's state is readable before the label is read.
 * Each is chosen for what the step actually is, not for decoration:
 * bookmark = kept for later, send = application went out, calendar = a meeting
 * is booked, check = accepted, close = turned down.
 */
export const STATUS_ICON: Record<Status, IconName> = {
  Saved: "bookmark",
  Applied: "send",
  Interview: "calendar",
  Offer: "check",
  Rejected: "close",
};
