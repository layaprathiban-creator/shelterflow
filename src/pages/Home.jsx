import React from "react";
import { useOutletContext } from "react-router-dom";
import VolunteerHome from "@/components/volunteer/VolunteerHome";
import StaffHome from "@/components/staff/StaffHome";

export default function Home() {
  const { me } = useOutletContext();
  return me.shelter_role === "staff" ? <StaffHome me={me} /> : <VolunteerHome me={me} />;
}