import React from "react";
import { Loader2 } from "lucide-react";
import { useShelterData } from "@/lib/useShelterData";
import MessagesCard from "@/components/messages/MessagesCard";
import StaffOverview from "@/components/staff/StaffOverview";
import StaffInsights from "@/components/staff/StaffInsights";

export default function StaffHome({ me }) {
  const data = useShelterData(me.shelter_id);
  if (data.loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;
  return (
    <div className="space-y-5">
      <h1 className="font-heading text-2xl">Shelter Dashboard</h1>
      <MessagesCard me={me} />
      <StaffOverview {...data} />
      <StaffInsights {...data} me={me} />
    </div>
  );
}