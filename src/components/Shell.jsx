import React from "react";
import { NavLink, Navigate, Outlet } from "react-router-dom";
import { Home, ListChecks, Activity, User, PawPrint, Users } from "lucide-react";
import { useMe } from "@/lib/useShelterData";
import Logo from "@/components/Logo";

const VOL = [["/home", "Home", Home], ["/tasks", "Tasks", ListChecks], ["/activity", "Activity", Activity], ["/profile", "Profile", User]];
const STAFF = [["/home", "Home", Home], ["/animals", "Animals", PawPrint], ["/volunteers", "Volunteers", Users], ["/profile", "Profile", User]];

export default function Shell() {
  const { data: me, isLoading } = useMe();
  if (isLoading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-4 border-secondary border-t-primary rounded-full animate-spin" /></div>;
  if (!me?.shelter_id || !me?.shelter_role) return <Navigate to="/onboarding" replace />;
  const tabs = me.shelter_role === "staff" ? STAFF : VOL;
  return (
    <div className="min-h-screen pb-24">
      <header className="sticky top-0 z-20 bg-background/90 backdrop-blur border-b">
        <div className="mx-auto max-w-3xl flex items-center justify-between px-4 py-2">
          <div className="flex items-center gap-2"><Logo size={28} text={false} /><span className="font-heading text-lg font-semibold text-primary">ShelterFlow</span></div>
          <span className="text-xs text-muted-foreground truncate max-w-[50%]">{me.shelter_name}</span>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-4 py-5"><Outlet context={{ me }} /></main>
      <nav className="fixed bottom-0 inset-x-0 z-30 border-t bg-card/95 backdrop-blur">
        <div className={`mx-auto max-w-3xl grid ${tabs.length === 4 ? "grid-cols-4" : "grid-cols-3"}`}>
          {tabs.map(([to, label, Icon]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex flex-col items-center gap-0.5 py-1.5 text-[11px] transition ${isActive ? "text-primary font-semibold" : "text-muted-foreground"}`}>
              <Icon className="w-4 h-4" />{label}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  );
}