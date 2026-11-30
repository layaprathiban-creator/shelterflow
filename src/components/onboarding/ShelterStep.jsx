import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import NearbyShelters from "@/components/onboarding/NearbyShelters";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Search, QrCode, Loader2, MapPin } from "lucide-react";

export default function ShelterStep({ onPick, onCode, onCreate, busy, error }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState(null);
  const [code, setCode] = useState("");
  const [name, setName] = useState("");
  const [loc, setLoc] = useState("");
  const [samples, setSamples] = useState(true);
  const [creating, setCreating] = useState(false);
  const [types, setTypes] = useState(["dog", "cat"]);
  const toggleType = (t, on) => setTypes(on ? [...types, t] : types.filter((x) => x !== t));

  const search = async (term = q) => {
    const rx = { $regex: term.trim(), $options: "i" };
    const r = await base44.entities.Shelter.filter(term.trim() ? { $or: [{ name: rx }, { location: rx }] } : {}, { limit: 50 });
    setResults(r.items);
  };
  useEffect(() => {
    const t = setTimeout(() => search(q), 300);
    return () => clearTimeout(t);
  }, [q]);
  const create = async () => {
    setCreating(true);
    await onCreate({ name, location: loc, withSamples: samples, animalTypes: types });
    setCreating(false);
  };

  return (
    <Tabs defaultValue="near">
      <TabsList className="grid grid-cols-5 w-full">
        <TabsTrigger value="near">Near me</TabsTrigger>
        <TabsTrigger value="search">Search</TabsTrigger>
        <TabsTrigger value="code">Code</TabsTrigger>
        <TabsTrigger value="qr">QR</TabsTrigger>
        <TabsTrigger value="new">Create</TabsTrigger>
      </TabsList>
      <TabsContent value="near"><NearbyShelters onPick={onPick} busy={busy} /></TabsContent>
      <TabsContent value="search" className="space-y-3">
        <div className="flex gap-2">
          <Input placeholder="Search by shelter name, city or state" value={q} onChange={(e) => setQ(e.target.value)} />
          <Button onClick={() => search()}><Search className="w-4 h-4" /></Button>
        </div>
        <p className="text-xs text-muted-foreground">All shelters registered in ShelterFlow are listed. Type your city or state to narrow to your local area.</p>
        {!results && <Loader2 className="w-5 h-5 animate-spin mx-auto text-primary" />}
        {results && results.length === 0 && <p className="text-sm text-muted-foreground">No shelters found. Try another search or create a new shelter workspace.</p>}
        <div className="space-y-2 max-h-80 overflow-y-auto">
        {results?.map((s) => (
          <button key={s.id} disabled={busy} onClick={() => onPick(s)} className="w-full text-left rounded-xl border bg-card p-3 hover:border-primary transition">
            <p className="font-medium">{s.name}</p>
            <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{s.location || "Location not set"}</p>
            {s.animal_types?.length > 0 && <p className="text-xs text-muted-foreground capitalize mt-0.5">{s.animal_types.join(", ")}</p>}
          </button>
        ))}
        </div>
      </TabsContent>
      <TabsContent value="code" className="space-y-3">
        <Input placeholder="Shelter code e.g. K7Q2XM" value={code} onChange={(e) => setCode(e.target.value)} className="uppercase tracking-widest" />
        <Button className="w-full" disabled={!code || busy} onClick={() => onCode(code)}>Join shelter</Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </TabsContent>
      <TabsContent value="qr" className="space-y-3 text-center">
        <div className="mx-auto w-40 h-40 rounded-2xl border-2 border-dashed border-primary/40 flex items-center justify-center"><QrCode className="w-16 h-16 text-primary/50" /></div>
        <p className="text-sm text-muted-foreground">Camera scanning isn't available in this prototype. Enter the code printed under your shelter's QR instead.</p>
        <Input placeholder="Code under the QR" value={code} onChange={(e) => setCode(e.target.value)} className="uppercase tracking-widest" />
        <Button className="w-full" disabled={!code || busy} onClick={() => onCode(code)}>Join with code</Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </TabsContent>
      <TabsContent value="new" className="space-y-3">
        <Input placeholder="Shelter name" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="City, State" value={loc} onChange={(e) => setLoc(e.target.value)} />
        <p className="text-xs text-muted-foreground">Animal types you care for</p>
        <div className="flex flex-wrap gap-4">{["dog", "cat", "rabbit", "other"].map((t) => (
          <label key={t} className="flex items-center gap-2 text-sm capitalize"><Checkbox checked={types.includes(t)} onCheckedChange={(on) => toggleType(t, !!on)} />{t}</label>
        ))}</div>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={samples} onCheckedChange={setSamples} /> Add demonstration animals, volunteers and activity (sample data, not real)</label>
        <Button className="w-full" disabled={!name || creating || busy} onClick={create}>
          {creating && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}Create shelter
        </Button>
        {error && <p className="text-sm text-destructive">{error}</p>}
      </TabsContent>
    </Tabs>
  );
}