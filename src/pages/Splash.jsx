import React, { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import Logo from "@/components/Logo";
import { useMe } from "@/lib/useShelterData";

export default function Splash() {
  const { data: me, isLoading } = useMe();
  const [done, setDone] = useState(false);
  useEffect(() => { const t = setTimeout(() => setDone(true), 1600); return () => clearTimeout(t); }, []);
  if (done && !isLoading) {
    return <Navigate to={me?.shelter_id && me?.shelter_role ? "/home" : "/onboarding"} replace />;
  }
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-b from-secondary to-background">
      <div className="animate-pulse"><Logo size={96} /></div>
      <p className="mt-3 text-sm text-muted-foreground">Smarter shelter care. No animal overlooked.</p>
    </div>
  );
}