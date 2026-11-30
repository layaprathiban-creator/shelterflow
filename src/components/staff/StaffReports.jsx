import React from "react";
import ReportCard from "@/components/staff/ReportCard";

const rank = (r) => (r.status === "resolved" ? 2 : r.kind === "urgent" ? 0 : 1);

export default function StaffReports({ reports, me }) {
  const list = [...reports].sort((a, b) => rank(a) - rank(b) || new Date(b.created_date) - new Date(a.created_date));
  return (
    <div className="space-y-3">
      {list.length === 0 && <p className="text-sm text-muted-foreground">No messages or reports yet.</p>}
      {list.map((r) => <ReportCard key={r.id} r={r} me={me} />)}
    </div>
  );
}