import React from "react";
import { formatDistanceToNow } from "date-fns";
import { AlertTriangle } from "lucide-react";
import PrivateImage from "@/components/shared/PrivateImage";

export default function UrgentReports({ reports }) {
  const urgent = reports.filter((r) => r.kind === "urgent" && r.status !== "resolved");
  return (
    <div className={`rounded-xl border p-3 space-y-2 ${urgent.length ? "border-destructive bg-destructive/5" : "bg-card"}`}>
      <div className={`flex items-center gap-2 font-medium text-sm ${urgent.length ? "text-destructive" : "text-muted-foreground"}`}>
        <AlertTriangle className="w-4 h-4" />Urgent reports ({urgent.length})
      </div>
      {urgent.length === 0 && <p className="text-sm text-muted-foreground">No urgent reports.</p>}
      {urgent.map((r) => (
        <div key={r.id} className="text-sm border-t border-destructive/20 pt-2 space-y-1">
          <p className="text-xs text-muted-foreground">{r.from_name || r.from_email}{r.animal_name && ` · ${r.animal_name}`} · {formatDistanceToNow(new Date(r.created_date), { addSuffix: true })}</p>
          <p className="whitespace-pre-line">{r.body}</p>
          {r.photo_url && <PrivateImage src={r.photo_url} alt="Incident photo" className="w-20 h-20 rounded-lg object-cover" link title="Open photo" />}
        </div>
      ))}
    </div>
  );
}