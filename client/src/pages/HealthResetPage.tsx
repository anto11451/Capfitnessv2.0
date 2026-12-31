import React, { useEffect, useState } from "react";
import Layout from "@/components/layout/Layout";
import { useAuth } from "@/App";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { Flame, Droplets, Sun, Moon, Footprints, Salad, Dumbbell, Sparkles, CalendarDays, Trophy } from "lucide-react";
import { format, addDays, differenceInCalendarDays, startOfDay, parseISO } from "date-fns";
import { getHealthReset, saveHealthReset } from "@/lib/googleSheetsApi";

type Item = { id: string; title: string; detail: string; icon: React.ElementType };
const ITEMS: Item[] = [
  { id: "wake", title: "Start the day on time", detail: "Aim for a consistent wake-up time. 7:00 AM is a suggested target, not a rule.", icon: Sun },
  { id: "water", title: "Hydrate steadily", detail: "Drink water regularly through the day; adjust to thirst, weather and activity.", icon: Droplets },
  { id: "breakfast", title: "Eat a balanced first meal", detail: "Include protein, fibre and a fruit or vegetable.", icon: Salad },
  { id: "movement", title: "Move your body", detail: "Complete your planned workout or an easy walk / mobility session.", icon: Dumbbell },
  { id: "steps", title: "Take movement breaks", detail: "Break up long sitting periods and add a comfortable walk.", icon: Footprints },
  { id: "meals", title: "Keep meals balanced", detail: "Choose regular meals with protein, vegetables and sensible portions.", icon: Salad },
  { id: "sleep", title: "Protect your sleep routine", detail: "Wind down and aim for a consistent bedtime.", icon: Moon },
];
type Logs = Record<string, string[]>;
const keyFor = (id: string) => "capsfitness_health_reset_v1_" + id;

export default function HealthResetPage() {
  const { user } = useAuth();
  const userId = (user as any)?.user_id || localStorage.getItem("user_id") || (user as any)?.email;
  const storageKey = userId ? keyFor(String(userId)) : "";
  const [startDate, setStartDate] = useState("");
  const [logs, setLogs] = useState<Logs>({});
  const [ready, setReady] = useState(false);
  const [selectedDay, setSelectedDay] = useState(0);
  const [syncStatus, setSyncStatus] = useState<"loading" | "synced" | "saving" | "offline">("loading");
  const [remoteLoaded, setRemoteLoaded] = useState(false);

  useEffect(() => {
    if (!storageKey) { setReady(true); setRemoteLoaded(true); return; }
    let cached: { startDate?: string; logs?: Logs } = {};
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) cached = JSON.parse(raw);
      setStartDate(cached.startDate || "");
      setLogs(cached.logs || {});
    } catch { /* ignore invalid local cache */ }
    setReady(true);
    setSyncStatus("loading");
    getHealthReset(String(userId)).then(remote => {
      if (remote?.ok && remote.reset) {
        setStartDate(remote.reset.start_date || "");
        setLogs(remote.reset.logs || {});
        localStorage.setItem(storageKey, JSON.stringify({ startDate: remote.reset.start_date || "", logs: remote.reset.logs || {} }));
        setSyncStatus("synced");
      } else if (remote?.ok) {
        setSyncStatus("synced");
      } else {
        setSyncStatus("offline");
      }
      setRemoteLoaded(true);
    }).catch(() => { setSyncStatus("offline"); setRemoteLoaded(true); });
  }, [storageKey]);

  const activate = () => {
    const today = format(new Date(), "yyyy-MM-dd");
    setStartDate(today);
    setLogs({});
    if (storageKey) localStorage.setItem(storageKey, JSON.stringify({ startDate: today, logs: {} }));
    setSelectedDay(0);
  };

  useEffect(() => {
    if (!ready || !remoteLoaded || !storageKey || !startDate) return;
    localStorage.setItem(storageKey, JSON.stringify({ startDate, logs }));
    setSyncStatus("saving");
    const timer = window.setTimeout(() => {
      saveHealthReset(String(userId), startDate, logs).then(result => {
        setSyncStatus(result?.ok ? "synced" : "offline");
      }).catch(() => setSyncStatus("offline"));
    }, 450);
    return () => window.clearTimeout(timer);
  }, [logs, startDate, ready, remoteLoaded, storageKey, userId]);

  const start = startDate ? startOfDay(parseISO(startDate)) : null;
  const todayIndex = start ? differenceInCalendarDays(startOfDay(new Date()), start) : 0;
  const expired = !!start && todayIndex >= 8;
  const activeDay = Math.min(6, Math.max(0, selectedDay));
  const dateKey = start ? format(addDays(start, activeDay), "yyyy-MM-dd") : "";
  const done = logs[dateKey] || [];
  const completed = done.length;
  const totalChecks = Object.values(logs).reduce((sum, arr) => sum + arr.length, 0);
  const totalPossible = 7 * 7;
  const overall = Math.round((totalChecks / totalPossible) * 100);
  const currentDay = start ? Math.min(7, Math.max(1, todayIndex + 1)) : 1;
  const isFuture = !!start && activeDay > Math.min(todayIndex, 6);
  const toggle = (id: string) => {
    if (!dateKey || expired || isFuture) return;
    setLogs(prev => {
      const next = new Set(prev[dateKey] || []);
      next.has(id) ? next.delete(id) : next.add(id);
      return { ...prev, [dateKey]: [...next] };
    });
  };

  if (!ready) return <Layout><div className="py-20 text-center text-white/60">Loading your reset…</div></Layout>;
  if (!userId) return <Layout><Card className="mx-auto max-w-xl p-8 bg-white/[0.03] border-white/10 text-white"><h1 className="text-2xl font-black">Log in to begin</h1><p className="mt-2 text-white/60">Your 7-day reset is available inside your CAP'S FITNESS member account.</p><Button className="mt-5" onClick={() => window.location.assign("/login")}>Go to login</Button></Card></Layout>;

  return <Layout>
    <div className="mx-auto max-w-5xl space-y-6 pb-10">
      <header className="relative overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/15 via-white/[0.03] to-transparent p-6 sm:p-9">
        <div className="absolute -right-8 -top-12 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
        <div className="relative">
          <div className="flex items-center gap-2 text-primary text-xs font-black tracking-[.25em] uppercase"><Sparkles className="h-4 w-4"/> CAP'S FITNESS • RESET PROTOCOL</div>
          <h1 className="mt-3 text-3xl sm:text-5xl font-black uppercase tracking-tight text-white">7 days. <span className="text-primary">Better habits.</span></h1>
          <p className="mt-3 max-w-2xl text-sm sm:text-base text-white/65">A simple daily routine to build consistency around hydration, balanced meals, movement and sleep. No crash diets. No detox claims. Just repeatable habits.</p>
          {!startDate && <Button onClick={activate} className="mt-6 bg-primary text-black hover:bg-primary/90 font-black"><Flame className="mr-2 h-4 w-4"/> Start my 7-day reset</Button>}
          {startDate && <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold text-white/70"><span className="rounded-full border border-white/10 bg-black/20 px-3 py-2">STARTED {format(start!, "dd MMM yyyy")}</span><span className="rounded-full border border-white/10 bg-black/20 px-3 py-2">ACCESS WINDOW: 8 DAYS</span><span className="rounded-full border border-white/10 bg-black/20 px-3 py-2">SHEET SYNC: {syncStatus === "synced" ? "SYNCED" : syncStatus === "saving" || syncStatus === "loading" ? "SYNCING…" : "LOCAL ONLY"}</span></div>}
        </div>
      </header>

      {expired ? <Card className="border-amber-400/30 bg-amber-400/5 p-6 text-white"><Trophy className="h-8 w-8 text-amber-300"/><h2 className="mt-3 text-2xl font-black">Your reset window has ended.</h2><p className="mt-2 text-white/60">Your saved checklist history remains on this device. Ask your coach if you'd like another reset assigned.</p><p className="mt-3 text-sm text-white/50">Completed {totalChecks} of {totalPossible} habit check-ins ({overall}%).</p></Card> : null}

      {startDate && !expired && <>
        <div className="grid gap-3 sm:grid-cols-3">
          <Card className="border-white/10 bg-white/[0.03] p-4 text-white"><div className="text-xs uppercase tracking-widest text-white/45">Challenge day</div><div className="mt-1 text-3xl font-black">{currentDay}<span className="text-base text-white/40"> / 7</span></div></Card>
          <Card className="border-white/10 bg-white/[0.03] p-4 text-white"><div className="text-xs uppercase tracking-widest text-white/45">Habits checked</div><div className="mt-1 text-3xl font-black">{totalChecks}<span className="text-base text-white/40"> / 49</span></div></Card>
          <Card className="border-white/10 bg-white/[0.03] p-4 text-white"><div className="text-xs uppercase tracking-widest text-white/45">Overall consistency</div><div className="mt-1 text-3xl font-black">{overall}%</div><Progress value={overall} className="mt-2 h-1.5 bg-white/10"/></Card>
        </div>

        <Card className="border-white/10 bg-white/[0.03] p-4 sm:p-6 text-white">
          <div className="flex items-center justify-between gap-3"><div><h2 className="text-lg font-black uppercase">Your 7-day journey</h2><p className="text-xs text-white/45">Choose a day to review its checklist.</p></div><CalendarDays className="h-5 w-5 text-primary"/></div>
          <div className="mt-4 grid grid-cols-7 gap-2">
            {Array.from({length:7},(_,i)=>{const d=format(addDays(start!,i),"yyyy-MM-dd");const count=(logs[d]||[]).length;const future=i>Math.min(todayIndex,6);return <button key={i} disabled={future} onClick={()=>setSelectedDay(i)} className={`rounded-xl border p-2 sm:p-3 text-center transition ${activeDay===i?"border-primary bg-primary/15":"border-white/10 bg-black/20"} ${future?"opacity-30":""}`}><div className="text-[9px] uppercase text-white/45">Day</div><div className="text-lg font-black">{i+1}</div><div className="mt-1 text-[9px] text-primary">{count}/7</div></button>})}
          </div>
        </Card>

        <Card className="border-white/10 bg-white/[0.03] p-5 sm:p-7 text-white">
          <div className="flex flex-wrap items-end justify-between gap-3"><div><div className="text-xs font-black uppercase tracking-[.2em] text-primary">Daily checklist</div><h2 className="mt-1 text-2xl font-black">DAY {activeDay+1}</h2><p className="text-sm text-white/45">{format(addDays(start!,activeDay),"EEEE, dd MMMM")}</p></div><div className="text-right"><div className="text-2xl font-black">{completed}/7</div><div className="text-[10px] uppercase tracking-widest text-white/40">completed</div></div></div>
          <Progress value={completed/7*100} className="mt-4 h-2 bg-white/10"/>
          <div className="mt-5 space-y-2">
            {ITEMS.map(item=>{const Icon=item.icon;const checked=done.includes(item.id);return <label key={item.id} className={`flex cursor-pointer items-start gap-3 rounded-2xl border p-4 transition ${checked?"border-primary/30 bg-primary/5":"border-white/10 bg-black/15"} ${isFuture?"opacity-40":""}`}><Checkbox checked={checked} disabled={isFuture} onCheckedChange={()=>toggle(item.id)} className="mt-1 border-white/30 data-[state=checked]:border-primary data-[state=checked]:bg-primary data-[state=checked]:text-black"/><span className="min-w-0 flex-1"><span className="flex items-center gap-2 font-bold"><Icon className={`h-4 w-4 ${checked?"text-primary":"text-white/45"}`}/>{item.title}</span><span className="mt-1 block text-xs leading-relaxed text-white/45">{item.detail}</span></span></label>})}
          </div>
          <p className="mt-4 text-xs text-white/40">Check off habits as you complete them. You can update today's list throughout the day; previous days stay available for review.</p>
        </Card>
        <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-white/45"><Sparkles className="h-4 w-4 shrink-0 text-primary"/>This is a general wellness habit challenge, not a medical detox or a substitute for individual medical advice. Adapt hydration, exercise and meal choices to your needs.</div>
      </>}
    </div>
  </Layout>;
}
