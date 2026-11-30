import React from "react";
import { rankAnimals } from "@/lib/priority";
import LiveBoard from "@/components/staff/LiveBoard";
import Stat from "@/components/shared/Stat";

export default function StaffOverview({ animals, activities, shifts }) {
  const attention = rankAnimals(animals, activities).filter((r) => r.score >= 25);
  const week = activities.filter((a) => Date.now() - new Date(a.logged_at || a.created_date) < 7 * 864e5).length;
  const onShift = shifts.filter((s) => !s.check_out).length;
  return (
    <div className="space-y-4">
      <LiveBoard animals={animals} />
      <div className="grid grid-cols-2 gap-2">
        <Stat label="Animals" value={animals.filter((a) => a.status !== "adopted").length} />
        <Stat label="Need attention" value={attention.length} />
        <Stat label="Activities (7 days)" value={week} />
        <Stat label="Volunteers on shift" value={onShift} />
      </div>
    </div>
  );
}