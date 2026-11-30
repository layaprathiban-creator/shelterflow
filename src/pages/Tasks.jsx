import React, { useState } from "react";
import { useOutletContext } from "react-router-dom";
import { startOfDay } from "date-fns";
import { useShelterData } from "@/lib/useShelterData";
import { rankAnimals, levelFor } from "@/lib/priority";
import { canHandle, isRestricted } from "@/lib/access";
import { fitsAnimal, canSeeTask, byPriority } from "@/lib/positions";
import { DISCLAIMER, HOLD_STATES, ACTIVE_STATES, liveOf } from "@/lib/constants";
import { Loader2 } from "lucide-react";
import AnimalAvatar from "@/components/shared/AnimalAvatar";
import LiveStatusBadge from "@/components/shared/LiveStatusBadge";
import TaskDetail from "@/components/volunteer/TaskDetail";
import TaskCard from "@/components/volunteer/TaskCard";
import OpenTaskDetail from "@/components/volunteer/OpenTaskDetail";

function Row({ item, note, onClick }) {
  const level = levelFor(item.score, item.insufficient);
  const restricted = isRestricted(item.animal);
  return (
    <button onClick={onClick} className="w-full flex items-start gap-3 rounded-xl border bg-card p-3 text-left hover:border-primary transition">
      <AnimalAvatar animal={item.animal} />
      <div className="flex-1 min-w-0 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <p className="font-medium truncate">{item.animal.name}</p>
          {!note && <span className={`text-xs px-2 py-0.5 rounded-full shrink-0 ${level.cls}`}>{level.label}</span>}
        </div>
        <p className="text-xs text-muted-foreground truncate">{note || item.suggestion}</p>
        {(restricted || liveOf(item.animal) !== "available") && (
          <div className="flex flex-wrap items-center gap-1">
            {restricted && <span className="text-[11px] px-2 py-0.5 rounded-full bg-secondary text-foreground">Staff approval</span>}
            {liveOf(item.animal) !== "available" && <LiveStatusBadge animal={item.animal} />}
          </div>
        )}
      </div>
    </button>
  );
}

export default function Tasks() {
  const { me } = useOutletContext();
  const { animals, activities, tasks, volunteers, loading } = useShelterData(me.shelter_id);
  const [sel, setSel] = useState(null);
  const [taskSel, setTaskSel] = useState(null);
  if (loading) return <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary" /></div>;

  const profile = volunteers.find((v) => v.email === me.email);
  const today = startOfDay(new Date());
  // The daily list starts fresh: only today's claims and completions count.
  const isToday = (d) => !!d && new Date(d) >= today;
  const taskFor = (id) => tasks.find((t) => t.animal_id === id && ((t.status === "claimed" && isToday(t.claimed_at)) || (t.status === "completed" && isToday(t.completed_at))));
  // Every animal the volunteer can see for their positions, including ones that need staff approval.
  const ranked = rankAnimals(animals, activities, (a) => fitsAnimal(profile?.positions, a)).map((r) => ({
    ...r,
    approved: canHandle(r.animal, me, profile),
    task: taskFor(r.animal.id),
  }));
  const held = (r) => !r.task && (HOLD_STATES.includes(liveOf(r.animal)) || (ACTIVE_STATES.includes(liveOf(r.animal)) && isToday(r.animal.active_since)));
  const animalOf = (t) => animals.find((a) => a.id === t.animal_id);
  const openTasks = tasks.filter((t) => canSeeTask(t, me, profile, animalOf(t))).sort(byPriority);
  const myGeneral = tasks.filter((t) => t.status === "claimed" && !t.animal_id && t.claimed_by_email === me.email && isToday(t.claimed_at));
  const attention = ranked.filter((r) => r.animal.needs_attention && !held(r));
  const others = ranked.filter((r) => !r.animal.needs_attention && !held(r));
  const heldList = ranked.filter(held);
  const noteFor = (r) => (r.task ? (r.task.status === "claimed" ? `Claimed by ${r.task.claimed_by_email === me.email ? "you" : r.task.claimed_by_name}` : `Done by ${r.task.claimed_by_name}`) : null);
  return (
    <div className="space-y-6">
      <div><h1 className="font-heading text-2xl">Tasks</h1>
        <p className="text-sm text-muted-foreground">Ranked by enrichment history, needs, staff priorities and your positions.</p></div>
      {(openTasks.length > 0 || myGeneral.length > 0) && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg">Tasks from staff <span className="text-muted-foreground text-sm">({openTasks.length + myGeneral.length})</span></h2>
          {myGeneral.map((t) => <TaskCard key={t.id} task={t} note="You're working on this" onClick={() => setTaskSel(t)} />)}
          {openTasks.map((t) => <TaskCard key={t.id} task={t} onClick={() => setTaskSel(t)} />)}
        </section>
      )}
      {attention.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg">Give me attention! <span className="text-muted-foreground text-sm">({attention.length})</span></h2>
          <p className="text-xs text-muted-foreground">Picked by staff. Start with these animals.</p>
          {attention.map((r) => <Row key={r.animal.id} item={r} note={noteFor(r)} onClick={() => setSel(r)} />)}
        </section>
      )}
      <section className="space-y-2">
        <h2 className="font-heading text-lg">Other animals <span className="text-muted-foreground text-sm">({others.length})</span></h2>
        {others.length === 0 && <p className="text-sm text-muted-foreground">Nothing to recommend right now for your positions and access.</p>}
        {others.map((r) => <Row key={r.animal.id} item={r} note={noteFor(r)} onClick={() => setSel(r)} />)}
      </section>
      {heldList.length > 0 && (
        <section className="space-y-2">
          <h2 className="font-heading text-lg">Not available right now <span className="text-muted-foreground text-sm">({heldList.length})</span></h2>
          {heldList.map((r) => <Row key={r.animal.id} item={r} note="Can't be started right now" onClick={() => setSel(r)} />)}
        </section>
      )}
      <p className="text-xs text-muted-foreground">{DISCLAIMER} Staff instructions and animal safety restrictions always come first.</p>
      {sel && <TaskDetail key={sel.animal.id} item={sel} onClose={() => setSel(null)} me={me} animals={animals} />}
      {taskSel && <OpenTaskDetail key={taskSel.id} task={taskSel} animal={animalOf(taskSel)} me={me} onClose={() => setTaskSel(null)} />}
    </div>
  );
}