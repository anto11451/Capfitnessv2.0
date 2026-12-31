import React, { useEffect, useMemo, useState } from "react";
import Layout from "@/components/layout/Layout";
import { useAuth } from "@/App";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Clock3, Flame, Leaf, Moon, Sun, Droplets, Dumbbell, Utensils, CalendarDays, Lock, RotateCcw } from "lucide-react";

type CheckItem = { id: string; label: string; detail: string; icon: React.ElementType };
type ChallengeState = { startedAt: string; days: Record<string, string[]> };

const ITEMS: CheckItem[] = [
  { id: "wake", label: "Wake up at 7:00 AM", detail: "Build a consistent morning routine.", icon: Sun },
  { id: "water", label: "Start with a glass of water", detail: "Hydrate after waking; sip water through the day.", icon: Droplets },
  { id: "sunlight", label: "Get 10–15 minutes of daylight", detail: "Take a relaxed outdoor walk if possible.", icon: Leaf },
  { id: "breakfast", label: "Eat a balanced, protein-rich meal", detail: "Choose a meal that fits your nutrition plan.", icon: Utensils },
  { id: "movement", label: "Complete your planned movement", detail: "Workout, mobility or a recovery walk — follow your plan.", icon: Dumbbell },
  { id: "wholefoods", label: "Include vegetables and whole foods", detail: "Aim for variety, fibre and sensible portions.", icon: Leaf },
  { id: "hydration", label: "Stay hydrated throughout the day", detail: "Use your coach's personal water target; needs vary.", icon: Droplets },
  { id: "sleep", label: "Wind down and protect your sleep", detail: "Reduce late-night scrolling and aim for 7–9 hours.", icon: Moon },
];

const DAY_MS = 24 * 60 * 60 * 1000;
const localDay = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
const dateKey = (value: Date) => `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;

export default function SevenDayResetPage() {
  const { user } = useAuth();
  const userId = (user as any)?.user_id || localStorage.getItem("user_id") || "member";
  const storageKey = `capsfitness_health_reset_v1_${userId}`;
  const [challenge, setChallenge] = useState<ChallengeState | null>(null);
  const [today, setToday] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => setToday(new Date()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved) as ChallengeState;
        if (parsed?.startedAt && parsed?.days) {
          setChallenge(parsed);
          return;
        }
      }
      const fresh: ChallengeState = { startedAt: new Date().toISOString(), days: {} };
      localStorage.setItem(storageKey, JSON.stringify(fresh));
      setChallenge(fresh);
    } catch {
      setChallenge({ startedAt: new Date().toISOString(), days: {} });
    }
  }, [storageKey]);

  const startDay = challenge ? localDay(new Date(challenge.startedAt)) : localDay(today);
  const currentDay = challenge ? Math.floor((localDay(today) - startDay) / DAY_MS) + 1 : 1;
  const active = currentDay >= 1 && currentDay <= 8;
  const selectedDate = new Date(startDay + (Math.min(Math.max(currentDay, 1), 8) - 1) * DAY_MS);
  const selectedKey = dateKey(selectedDate);
  const completed = challenge?.days[selectedKey] || [];
  const doneCount = completed.length;
  const percent = Math.round((doneCount / ITEMS.length) * 100);

  const daySummaries = useMemo(() => {
    if (!challenge) return [];
    return Array.from({ length: 8 }, (_, index) => {
      const date = new Date(startDay + index * DAY_MS);
      const key = dateKey(date);
      const count = (challenge.days[key] || []).length;
      return { day: index + 1, key, date, count, done: count === ITEMS.length };
    });
  }, [challenge, startDay]);

  const toggle = (id: string) => {
    if (!challenge || !active) return;
    const next = new Set(completed);
    next.has(id) ? next.delete(id) : next.add(id);
    const updated = { ...challenge, days: { ...challenge.days, [selectedKey]: [...next] } };
    setChallenge(updated);
    localStorage.setItem(storageKey, JSON.stringify(updated));
  };

  const reset = () => {
    const fresh: ChallengeState = { startedAt: new Date().toISOString(), days: {} };
    setChallenge(fresh);
    localStorage.setItem(storageKey, JSON.stringify(fresh));
  };

  if (!challenge) return <Layout><div className="min-h-[55vh] grid place-items-center text-white/60">Preparing your reset…</div></Layout>;

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6 pb-10">
        <header className="relative overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/15 via-[#101a18] to-black p-6 sm:p-9">
          <div className="absolute -right-8 -top-10 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center gap-2 text-primary text-[10px] font-black tracking-[0.28em] uppercase"><Flame className="h-4 w-4" /> CAP'S FITNESS • RESET PROTOCOL</div>
            <h1 className="mt-3 text-3xl sm:text-5xl font-black tracking-tight text-white">8 DAYS. BETTER HABITS.</h1>
            <p className="mt-3 max-w-xl text-sm sm:text-base text-white/65">A simple daily checklist to help you build consistency with sleep, hydration, food and movement. No crash diets. No “detox” promises. Just repeatable habits.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3"><p className="text-[10px] uppercase tracking-widest text-white/45">Challenge day</p><p className="text-2xl font-black text-white">{active ? `${currentDay} / 8` : "Complete"}</p></div>
              <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3"><p className="text-[10px] uppercase tracking-widest text-white/45">Today's progress</p><p className="text-2xl font-black text-primary">{percent}%</p></div>
              <div className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3"><p className="text-[10px] uppercase tracking-widest text-white/45">Habits checked</p><p className="text-2xl font-black text-white">{doneCount} / {ITEMS.length}</p></div>
            </div>
          </div>
        </header>

        {!active && <Card className="border-primary/20 bg-primary/5 p-5 text-white"><div className="flex gap-3"><Lock className="h-5 w-5 text-primary shrink-0" /><div><h2 className="font-bold">Your 8-day challenge has ended</h2><p className="mt-1 text-sm text-white/60">Your history remains on this device. You can start a fresh challenge whenever you're ready.</p><Button onClick={reset} className="mt-4 bg-primary text-black hover:bg-primary/90"><RotateCcw className="mr-2 h-4 w-4" /> Start again</Button></div></div></Card>}

        {active && <section className="space-y-4">
          <div className="flex items-end justify-between gap-3"><div><p className="text-xs font-bold uppercase tracking-[0.22em] text-primary">Today's mission</p><h2 className="mt-1 text-2xl font-black text-white">{selectedDate.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" })}</h2></div><span className="text-xs text-white/45">Tap to mark complete</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${percent}%` }} /></div>
          <div className="grid gap-3">
            {ITEMS.map((item) => {
              const Icon = item.icon;
              const checked = completed.includes(item.id);
              return <button key={item.id} type="button" onClick={() => toggle(item.id)} className={`flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition-all ${checked ? "border-primary/40 bg-primary/10" : "border-white/10 bg-white/[0.03] hover:border-white/20"}`}>
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${checked ? "bg-primary text-black" : "bg-white/5 text-primary"}`}>{checked ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}</span>
                <span className="min-w-0 flex-1"><span className={`block font-bold ${checked ? "text-primary" : "text-white"}`}>{item.label}</span><span className="mt-1 block text-xs text-white/45">{item.detail}</span></span>
                <span className={`h-6 w-6 shrink-0 rounded-full border grid place-items-center ${checked ? "border-primary bg-primary text-black" : "border-white/20"}`}>{checked && <Check className="h-4 w-4" />}</span>
              </button>;
            })}
          </div>
        </section>}

        <Card className="border-white/10 bg-white/[0.025] p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3"><div><p className="text-[10px] font-black uppercase tracking-[0.24em] text-primary">Your consistency</p><h2 className="mt-1 text-xl font-black text-white">Challenge history</h2></div><CalendarDays className="h-5 w-5 text-primary" /></div>
          <div className="mt-5 grid grid-cols-4 sm:grid-cols-8 gap-2">
            {daySummaries.map((day) => <div key={day.key} className={`rounded-xl border p-2 text-center ${day.done ? "border-primary/40 bg-primary/10" : day.day === currentDay && active ? "border-primary/30 bg-white/5" : "border-white/10 bg-black/20"}`}><p className="text-[9px] font-bold uppercase text-white/40">Day</p><p className="text-lg font-black text-white">{day.day}</p><div className={`mx-auto mt-1 h-1.5 w-7 rounded-full ${day.done ? "bg-primary" : "bg-white/10"}`} /><p className="mt-1 text-[9px] text-white/45">{day.count}/8</p></div>)}
          </div>
          <p className="mt-4 text-xs text-white/40">A day is complete when all 8 habits are checked. Missed days stay visible — progress is about consistency, not perfection.</p>
        </Card>

        <div className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.02] p-4 text-xs leading-relaxed text-white/45"><Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-primary" /><p>Access runs for 8 calendar days from the first time you open this page. Your checklist is saved in this browser on this device. Clearing browser data or switching devices can remove or hide your history. This version does not sync progress to the coach dashboard.</p></div>
      </div>
    </Layout>
  );
}
