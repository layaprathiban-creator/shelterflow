import React from "react";
import { LIVE_LABEL, LIVE_STYLE, ACTIVE_STATES, liveOf } from "@/lib/constants";

export default function LiveStatusBadge({ animal }) {
  const s = liveOf(animal);
  const who = ACTIVE_STATES.includes(s) && animal.active_volunteer_name ? ` · ${animal.active_volunteer_name}` : "";
  return <span className={`text-xs px-2 py-0.5 rounded-full whitespace-nowrap ${LIVE_STYLE[s]}`}>{LIVE_LABEL[s]}{who}</span>;
}