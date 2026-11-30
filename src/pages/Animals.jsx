import React, { useState } from "react";
import { Link, Navigate, useOutletContext } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useShelterData, useRefresh } from "@/lib/useShelterData";
import { STATUS_LABEL, STATUS_STYLE } from "@/lib/constants";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import AddAnimalForm, { EMPTY_ANIMAL } from "@/components/staff/AddAnimalForm";
import { Loader2, Plus, Star } from "lucide-react";
import AnimalAvatar from "@/components/shared/AnimalAvatar";
import LiveStatusBadge from "@/components/shared/LiveStatusBadge";

export default function Animals() {
  const { me } = useOutletContext();
  const { animals, loading } = useShelterData(me.shelter_id);
  const refresh = useRefresh();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_ANIMAL);
  if (me.shelter_role !== "staff") return <Navigate to="/home" replace />;
  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;

  const list = animals.filter((a) => a.status !== "adopted" && a.name.toLowerCase().includes(q.toLowerCase()));
  const toggleAttention = async (e, a) => {
    e.preventDefault();
    e.stopPropagation();
    await base44.entities.Animal.update(a.id, { needs_attention: !a.needs_attention });
    await refresh();
  };
  const add = async () => {
    const yn = (v) => (v === "unknown" ? undefined : v === "yes");
    const { fixed, house_trained, sex, intake_date, ...rest } = form;
    await base44.entities.Animal.create({
      ...rest, sex, fixed: yn(fixed), house_trained: yn(house_trained), ...(intake_date && { intake_date }),
      shelter_id: me.shelter_id, status: "available",
    });
    await refresh();
    setOpen(false);
    setForm(EMPTY_ANIMAL);
  };
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between"><h1 className="font-heading text-2xl">Animals</h1><Button onClick={() => setOpen(true)}><Plus className="w-4 h-4 mr-1" />Add</Button></div>
      <Input placeholder="Search by name" value={q} onChange={(e) => setQ(e.target.value)} />
      {list.length === 0 && <p className="text-sm text-muted-foreground">No animals found.</p>}
      {list.map((a) => (
        <Link key={a.id} to={`/animals/${a.id}`} className="flex items-center gap-3 rounded-xl border bg-card p-3 hover:border-primary transition">
          <AnimalAvatar animal={a} />
          <div className="flex-1 min-w-0 space-y-0.5">
            <p className="font-medium">{a.name}{a.is_demo && <span className="ml-2 text-[10px] uppercase border rounded px-1 text-muted-foreground">Demo</span>}</p>
            <p className="text-xs text-muted-foreground">{a.breed} {a.age && `· ${a.age}`}</p>
            <LiveStatusBadge animal={a} />
          </div>
          <button
            type="button"
            onClick={(e) => toggleAttention(e, a)}
            title={a.needs_attention ? "Remove from Give me attention" : "Give me attention"}
            className={`p-1.5 rounded-full shrink-0 ${a.needs_attention ? "bg-secondary text-primary" : "text-muted-foreground"}`}
          >
            <Star className={`w-4 h-4 ${a.needs_attention ? "fill-current" : ""}`} />
          </button>
          <span className={`text-xs px-2 py-0.5 rounded-full ${STATUS_STYLE[a.status]}`}>{STATUS_LABEL[a.status]}</span>
        </Link>
      ))}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="font-heading">Add animal</DialogTitle></DialogHeader>
          <AddAnimalForm form={form} setForm={setForm} />
          <Button className="w-full" disabled={!form.name} onClick={add}>Add animal</Button>
        </DialogContent>
      </Dialog>
    </div>
  );
}