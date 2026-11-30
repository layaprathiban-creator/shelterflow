import React from "react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import UrgentReports from "@/components/staff/UrgentReports";
import StaffReports from "@/components/staff/StaffReports";
import InsightAdoptions from "@/components/staff/InsightAdoptions";
import InsightGaps from "@/components/staff/InsightGaps";
import { DISCLAIMER } from "@/lib/constants";

export default function StaffInsights({ animals, activities, reports, notifications, me }) {
  const open = reports.filter((r) => r.status === "new").length;
  return (
    <section className="space-y-3">
      <h2 className="font-heading text-lg">Insights</h2>
      <UrgentReports reports={reports} />
      <Tabs defaultValue="updates">
        <TabsList className="grid grid-cols-3 w-full">
          <TabsTrigger value="updates">Updates{open > 0 && ` (${open})`}</TabsTrigger>
          <TabsTrigger value="adoptions">Adoptions</TabsTrigger>
          <TabsTrigger value="gaps">Enrichment</TabsTrigger>
        </TabsList>
        <TabsContent value="updates"><StaffReports reports={reports} me={me} /></TabsContent>
        <TabsContent value="adoptions"><InsightAdoptions notifications={notifications} /></TabsContent>
        <TabsContent value="gaps"><InsightGaps animals={animals} activities={activities} /></TabsContent>
      </Tabs>
      <p className="text-xs text-muted-foreground">{DISCLAIMER}</p>
    </section>
  );
}