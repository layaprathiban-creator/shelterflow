import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import Logo from "@/components/Logo";
import ShelterStep from "@/components/onboarding/ShelterStep";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { seedSamples } from "@/lib/seed";
import { HeartHandshake, ClipboardList, ListChecks, ShieldCheck, MessageSquare } from "lucide-react";

const ROLES = [
  { id: "volunteer", title: "Volunteer", desc: "Get a priority task queue, log activities and track your impact.", icon: HeartHandshake },
  { id: "staff", title: "Staff / Admin", desc: "Manage animals, see care gaps and review volunteer progress.", icon: ClipboardList },
];
const INTRO = [
  [ListChecks, "Know which animals need enrichment next, with the reasons shown"],
  [ShieldCheck, "Follow each animal's care instructions and handling permissions"],
  [MessageSquare, "Reach staff quickly without hunting them down"],
];

export default function Onboarding() {
  const [step, setStep] = useState(0);
  const [role, setRole] = useState(null);
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const qc = useQueryClient();

  const [pending, setPending] = useState(null);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");

  const done = async () => {
    qc.setQueryData(["me"], await base44.auth.me());
    nav("/home", { replace: true });
  };

  // The server checks the shelter code (and grants the role); the browser never sets membership itself.
  const join = async (payload) => {
    setBusy(true);
    setError("");
    const { data } = await base44.functions.invoke("shelterAccess", { action: "join", role, ...payload });
    if (data.ok) return done();
    setBusy(false);
    if (data.needs_code) return setPending(payload.shelter);
    setError(data.message);
  };
  const pick = (shelter) => join({ shelter_id: shelter.id, shelter });
  const joinPending = () => join({ shelter_id: pending.id, code });
  const joinCode = (c) => join({ code: c });

  const create = async ({ name, location, withSamples, animalTypes }) => {
    setBusy(true);
    setError("");
    const { data } = await base44.functions.invoke("shelterAccess", { action: "create", name, location, animal_types: animalTypes });
    if (!data.ok) {
      setBusy(false);
      return setError(data.message);
    }
    if (withSamples) await seedSamples(data.shelter_id);
    await done();
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-secondary/70 to-background px-4 py-10">
      <div className="mx-auto max-w-md space-y-6">
        <Logo size={56} />
        <div className="rounded-3xl bg-card border p-6 shadow-sm space-y-4">
          {step === 0 && (
            <>
              <div><h1 className="font-heading text-2xl">Welcome to ShelterFlow</h1>
                <p className="text-sm text-muted-foreground">Free tools to coordinate volunteers and keep every animal enriched.</p></div>
              {INTRO.map(([Icon, text]) => <p key={text} className="flex gap-3 text-sm"><Icon className="w-5 h-5 text-primary shrink-0" />{text}</p>)}
              <Button className="w-full" onClick={() => setStep(1)}>Get started</Button>
            </>
          )}
          {step === 1 && (
            <>
              <div><h1 className="font-heading text-2xl">How will you use ShelterFlow?</h1><p className="text-sm text-muted-foreground">Step 1 of 2 · Choose your role</p></div>
              {ROLES.map((r) => (
                <button key={r.id} onClick={() => { setRole(r.id); setStep(2); }} className="w-full flex gap-3 text-left rounded-2xl border p-4 hover:border-primary hover:bg-secondary/40 transition">
                  <r.icon className="w-6 h-6 text-primary shrink-0" />
                  <span><span className="block font-medium">{r.title}</span><span className="text-sm text-muted-foreground">{r.desc}</span></span>
                </button>
              ))}
            </>
          )}
          {step === 2 && (
            <>
              <div><h1 className="font-heading text-2xl">Connect your shelter</h1>
                <p className="text-sm text-muted-foreground">Step 2 of 2 · <button className="underline" onClick={() => setStep(1)}>Change role</button></p></div>
              {pending ? (
                <div className="space-y-3">
                  <p className="text-sm">Enter the {role === "staff" ? "staff" : "join"} code for <b>{pending.name}</b>. Ask the shelter's staff for it.</p>
                  <Input placeholder="Code" value={code} onChange={(e) => setCode(e.target.value)} className="uppercase tracking-widest" />
                  {error && <p className="text-sm text-destructive">{error}</p>}
                  <Button className="w-full" disabled={!code || busy} onClick={joinPending}>Join shelter</Button>
                  <button className="text-xs underline" onClick={() => { setPending(null); setCode(""); setError(""); }}>Back</button>
                </div>
              ) : (
                <ShelterStep onPick={pick} onCode={joinCode} onCreate={create} busy={busy} error={error} />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}