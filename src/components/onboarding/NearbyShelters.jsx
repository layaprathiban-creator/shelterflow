import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, LocateFixed, Search, MapPin, Phone, Globe } from "lucide-react";

const RADIUS_M = 50000;

const km = (a, b, c, d) => {
  const r = (x) => (x * Math.PI) / 180;
  const h = Math.sin(r(c - a) / 2) ** 2 + Math.cos(r(a)) * Math.cos(r(c)) * Math.sin(r(d - b) / 2) ** 2;
  return 6371 * 2 * Math.asin(Math.sqrt(h));
};

const address = (t) =>
  [[t["addr:housenumber"], t["addr:street"]].filter(Boolean).join(" "), t["addr:city"], t["addr:state"]].filter(Boolean).join(", ");

const getPosition = () =>
  new Promise((res, rej) => navigator.geolocation ? navigator.geolocation.getCurrentPosition(res, rej, { timeout: 15000 }) : rej(new Error("unsupported")));

export default function NearbyShelters({ onPick, busy }) {
  const [zip, setZip] = useState("");
  const [state, setState] = useState("idle");
  const [list, setList] = useState([]);
  const [error, setError] = useState("");

  const locate = async (useGps) => {
    if (useGps) {
      try {
        const { coords } = await getPosition();
        return { lat: coords.latitude, lon: coords.longitude };
      } catch {
        setError("We couldn't get your location. Allow location access, or enter your zip code.");
        return null;
      }
    }
    const geo = await fetch(`https://nominatim.openstreetmap.org/search?postalcode=${encodeURIComponent(zip.trim())}&country=US&format=json&limit=1`);
    const hits = geo.ok ? await geo.json() : [];
    if (!hits.length) {
      setError("We couldn't find that zip code. Check it and try again.");
      return null;
    }
    return { lat: parseFloat(hits[0].lat), lon: parseFloat(hits[0].lon) };
  };

  const find = async (useGps = false) => {
    setState("loading");
    setError("");
    const origin = await locate(useGps);
    if (!origin) return setState("idle");
    const { lat, lon } = origin;
    const query = `[out:json][timeout:25];nwr["amenity"="animal_shelter"](around:${RADIUS_M},${lat},${lon});out center tags;`;
    const resp = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      body: "data=" + encodeURIComponent(query),
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });
    if (!resp.ok) {
      setError("The OpenStreetMap service is busy. Please try again in a moment.");
      return setState("idle");
    }
    const data = await resp.json();
    const mine = (await base44.entities.Shelter.list("-created_date", 200)).items || [];
    const rows = data.elements
      .filter((e) => e.tags?.name)
      .map((e) => {
        const eLat = e.lat ?? e.center?.lat;
        const eLon = e.lon ?? e.center?.lon;
        return {
          id: `${e.type}${e.id}`,
          tags: e.tags,
          distance: km(lat, lon, eLat, eLon),
          registered: mine.find((s) => s.name.trim().toLowerCase() === e.tags.name.trim().toLowerCase()),
        };
      })
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 15);
    setList(rows);
    setState("done");
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input placeholder="Enter your zip code" inputMode="numeric" maxLength={10} value={zip} onChange={(e) => setZip(e.target.value)} onKeyDown={(e) => e.key === "Enter" && zip.trim() && find()} />
        <Button onClick={() => find()} disabled={!zip.trim() || state === "loading"}>
          {state === "loading" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
        </Button>
      </div>
      <button className="text-xs underline text-primary flex items-center gap-1" disabled={state === "loading"} onClick={() => find(true)}><LocateFixed className="w-3 h-3" />Use my current location instead</button>
      <p className="text-xs text-muted-foreground">Finds animal shelters within about 30 miles using OpenStreetMap data. Your zip code and location aren't saved.</p>
      {error && <p className="text-sm text-destructive">{error}</p>}
      {state === "done" && list.length === 0 && <p className="text-sm text-muted-foreground">No animal shelters found nearby on OpenStreetMap. Try the Search or Create tab.</p>}
      <div className="space-y-2 max-h-80 overflow-y-auto">
        {list.map((s) => (
          <div key={s.id} className="rounded-xl border bg-card p-3 space-y-1">
            <div className="flex justify-between gap-2">
              <p className="font-medium">{s.tags.name}</p>
              <span className="text-xs text-muted-foreground shrink-0">{(s.distance * 0.621371).toFixed(1)} mi</span>
            </div>
            {address(s.tags) && <p className="text-xs text-muted-foreground flex items-center gap-1"><MapPin className="w-3 h-3" />{address(s.tags)}</p>}
            {(s.tags.phone || s.tags["contact:phone"]) && <p className="text-xs text-muted-foreground flex items-center gap-1"><Phone className="w-3 h-3" />{s.tags.phone || s.tags["contact:phone"]}</p>}
            {(s.tags.website || s.tags["contact:website"]) && <p className="text-xs text-muted-foreground flex items-center gap-1 break-all"><Globe className="w-3 h-3 shrink-0" />{s.tags.website || s.tags["contact:website"]}</p>}
            {s.registered ? (
              <Button size="sm" className="w-full mt-1" disabled={busy} onClick={() => onPick(s.registered)}>Join on ShelterFlow</Button>
            ) : (
              <p className="text-xs text-muted-foreground pt-1">Not on ShelterFlow yet. Ask them for their join code.</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}