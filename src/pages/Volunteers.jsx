import React from "react";
import { Navigate, useOutletContext } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useShelterData } from "@/lib/useShelterData";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import VolunteerList from "@/components/volunteers/VolunteerList";
import VolunteerPhotos from "@/components/volunteers/VolunteerPhotos";

export default function Volunteers() {
  const { me } = useOutletContext();
  const data = useShelterData(me.shelter_id);
  if (me.shelter_role !== "staff") return <Navigate to="/home" replace />;
  if (data.loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;
  return (
    <div className="space-y-4">
      <h1 className="font-heading text-2xl">Volunteers</h1>
      <Tabs defaultValue="people">
        <TabsList className="grid grid-cols-2 w-full">
          <TabsTrigger value="people">People</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
        </TabsList>
        <TabsContent value="people"><VolunteerList {...data} me={me} /></TabsContent>
        <TabsContent value="photos"><VolunteerPhotos photos={data.photos} activities={data.activities} /></TabsContent>
      </Tabs>
    </div>
  );
}