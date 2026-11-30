import React, { useState, useEffect } from "react";
import { useNavigate, useOutletContext, Link } from "react-router-dom";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { base44 } from "@/api/base44Client";
import { useQueryClient } from "@tanstack/react-query";
import MyAuthorization from "@/components/shared/MyAuthorization";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/use-toast";
import { useShelterData, useRefresh } from "@/lib/useShelterData";

const PREFS = [["notif_tasks", "New priority tasks"], ["notif_updates", "Shelter updates"], ["notif_reminders", "Shift reminders"]];

export default function Profile() {
  const { me } = useOutletContext();
  const qc = useQueryClient();
  const nav = useNavigate();
  const { toast } = useToast();
  const refresh = useRefresh();
  const [name, setName] = useState(me.full_name || "");
  const update = async (data) => { await base44.auth.updateMe(data); await qc.invalidateQueries({ queryKey: ["me"] }); };
  const { volunteers } = useShelterData(me.shelter_id);
  const mine = volunteers.find((v) => v.email === me.email);
  const [phone, setPhone] = useState("");
  useEffect(() => { setPhone(mine?.phone || ""); }, [mine?.phone]);
  const savePhone = async () => {
    if (mine) await base44.entities.VolunteerProfile.update(mine.id, { phone });
    else await base44.entities.VolunteerProfile.create({ shelter_id: me.shelter_id, email: me.email, name: me.full_name, phone });
    await refresh();
    toast({ title: "Phone number saved" });
  };
  const [codes, setCodes] = useState(null);
  useEffect(() => {
    if (me.shelter_role === "staff") base44.functions.invoke("shelterAccess", { action: "codes" }).then((r) => setCodes(r.data));
  }, [me.shelter_role]);
  const switchShelter = async () => {
    await base44.functions.invoke("shelterAccess", { action: "leave" });
    await qc.invalidateQueries({ queryKey: ["me"] });
    nav("/onboarding");
  };

  const deleteAccount = async () => {
    await base44.functions.invoke("deleteAccount", { confirm: true });
    base44.auth.logout();
  };

  return (
    <div className="space-y-6">
      <h1 className="font-heading text-2xl">Profile</h1>
      <section className="rounded-2xl border bg-card p-4 space-y-3">
        <p className="text-sm text-muted-foreground">{me.email}</p>
        <div className="flex gap-2"><Input value={name} onChange={(e) => setName(e.target.value)} />
          <Button onClick={async () => { await update({ full_name: name }); toast({ title: "Name updated" }); }}>Save</Button></div>
        {me.shelter_role !== "staff" && me.shelter_id && (
          <div className="space-y-1">
            <div className="flex gap-2"><Input type="tel" placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value)} />
              <Button onClick={savePhone}>Save</Button></div>
            <p className="text-xs text-muted-foreground">Shelter staff can see your phone number.</p>
          </div>
        )}
        <p className="text-sm"><b>Role:</b> {me.shelter_role === "staff" ? "Staff / Admin" : "Volunteer"}</p>
        <p className="text-sm"><b>Shelter:</b> {me.shelter_name}</p>
        {codes?.ok && (
          <>
            <p className="text-sm"><b>Volunteer code:</b> <span className="tracking-widest font-mono">{codes.code}</span> <span className="text-muted-foreground">(share with volunteers)</span></p>
            <p className="text-sm"><b>Staff code:</b> <span className="tracking-widest font-mono">{codes.staff_code}</span> <span className="text-muted-foreground">(share only with staff)</span></p>
          </>
        )}
        <p className="text-xs text-muted-foreground">Permissions: {me.shelter_role === "staff" ? "manage animals, priorities and reports" : "view tasks, log activities, upload photos"}</p>
      </section>
      <section className="rounded-2xl border bg-card p-4 space-y-3">
        <h2 className="font-heading text-lg">Notifications</h2>
        {PREFS.map(([k, label]) => (
          <div key={k} className="flex items-center justify-between text-sm">{label}
            <Switch checked={me[k] !== false} onCheckedChange={(v) => update({ [k]: v })} /></div>
        ))}
      </section>
      {me.shelter_role !== "staff" && me.shelter_id && <MyAuthorization me={me} />}
      <div className="space-y-2">
        <Button variant="outline" className="w-full" onClick={switchShelter}>Change role or shelter</Button>
        <Button variant="ghost" className="w-full" onClick={() => base44.auth.logout()}>Log out</Button>
        <Link to="/privacy" className="block text-center text-sm underline py-1">Privacy Policy</Link>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="ghost" className="w-full text-destructive hover:text-destructive">Delete account</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete your account?</AlertDialogTitle>
              <AlertDialogDescription>This permanently removes your account, profile and shift records. This cannot be undone.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={deleteAccount}>Delete account</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}