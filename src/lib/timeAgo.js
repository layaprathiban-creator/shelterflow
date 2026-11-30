import { formatDistanceToNow } from "date-fns";

// Server timestamps are UTC but may lack a "Z"; treat them as UTC so "just sent" never reads as the future.
export function timeAgo(value) {
  const s = String(value);
  const d = new Date(/[zZ]|[+-]\d\d:?\d\d$/.test(s) ? s : `${s}Z`);
  if (d > new Date()) return "just now";
  return formatDistanceToNow(d, { addSuffix: true });
}