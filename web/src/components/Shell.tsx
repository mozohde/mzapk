"use client";
import React, { useMemo, useState } from "react";
import { LuBookOpen, LuDumbbell, LuUser, LuChevronRight, LuChevronLeft, LuPlus, LuTrash2, LuX, LuDroplets, LuSearch } from "react-icons/lu";
import HomePage from "@/page";
import BackupPanel from "@/components/BackupPanel";
import { BASE_FOODS, MEALS, Food, Entry, Goal, useDiary, dateStr, round, calc } from "@/lib/diary";

type Tab = "diary" | "plan" | "me";

function Ring({ eaten, goal }: { eaten: number; goal: number }) {
  const left = goal - eaten, pct = Math.min(1, eaten / Math.max(goal, 1)), R = 52, C = 2 * Math.PI * R;
  return (
    <svg viewBox="0 0 130 130" className="rng">
      <circle cx="65" cy="65" r={R} className="ring-bg" />
      <circle cx="65" cy="65" r={R} className={"ring-fg" + (left < 0 ? " over" : "")} strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 65 65)" />
      <text x="65" y="62" textAnchor="middle" className="ring-n">{Math.abs(round(left))}</text>
      <text x="65" y="80" textAnchor="middle" className="ring-l">{left < 0 ? "زيادة" : "متبقي"}</text>
    </svg>
  );
}
const Macro = ({ label, v, g, cls }: { label: string; v: number; g: number; cls: string }) => (
  <div className="macro"><div className="macro-h"><b>{label}</b><span>{round(v)} / {g} جم</span></div>
    <div className="bar"><i className={cls} style={{ width: Math.min(100, (v / Math.max(g, 1)) * 100) + "%" }} /></div></div>
);

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (<div className="sheet-bg" onClick={onClose}><div className="sheet" onClick={(e) => e.stopPropagation()}>
    <div className="sheet-h"><b>{title}</b><button className="ib" onClick={onClose}><LuX /></button></div>{children}</div></div>);
}

function Num({ label, value, set }: { label: string; value: number | string; set: (n: number) => void }) {
  return (<label className="fld"><span>{label}</span><input type="number" inputMode="decimal" value={value} onChange={(e) => set(parseFloat(e.target.value) || 0)} /></label>);
}

function AddFood({ meal, date, foods, onAddCustom, onAdd, onClose }: { meal: string; date: string; foods: Food[]; onAddCustom: (f: Food) => void; onAdd: (e: Omit<Entry, "id">) => void; onClose: () => void }) {
  const [q, setQ] = useState(""); const [sel, setSel] = useState<Food | null>(null); const [grams, setGrams] = useState(100);
  const [mk, setMk] = useState(false); const [nf, setNf] = useState({ name: "", kcal: 0, p: 0, c: 0, f: 0 });
  const list = useMemo(() => foods.filter((f) => f.name.includes(q.trim())), [foods, q]);
  const pick = (f: Food) => { setSel(f); setGrams(f.g); };
  const add = () => { if (!sel) return; const m = calc(sel, grams); onAdd({ date, meal, name: sel.name, grams, kcal: m.kcal, p: m.p, c: m.c, f: m.f }); onClose(); };
  if (mk) return (<Sheet title="أكلة جديدة (لكل 100 جرام)" onClose={onClose}>
    <label className="fld"><span>الاسم</span><input value={nf.name} onChange={(e) => setNf({ ...nf, name: e.target.value })} /></label>
    <div className="grid2"><Num label="سعرات" value={nf.kcal} set={(n) => setNf({ ...nf, kcal: n })} /><Num label="بروتين" value={nf.p} set={(n) => setNf({ ...nf, p: n })} />
      <Num label="كارب" value={nf.c} set={(n) => setNf({ ...nf, c: n })} /><Num label="دهون" value={nf.f} set={(n) => setNf({ ...nf, f: n })} /></div>
    <button className="btn" disabled={!nf.name.trim()} onClick={() => { const f: Food = { id: "c" + Date.now(), ...nf, name: nf.name.trim(), unit: "100 جم", g: 100 }; onAddCustom(f); setMk(false); pick(f); }}>حفظ واختيار</button></Sheet>);
  if (sel) { const m = calc(sel, grams); return (<Sheet title={sel.name} onClose={onClose}>
    <Num label={`الكمية بالجرام (الحصة: ${sel.unit} ≈ ${sel.g} جم)`} value={grams} set={setGrams} />
    <div className="sum"><b>{round(m.kcal)}</b> سعرة · ب {round(m.p)} · ك {m.c.toFixed(1)} · د {round(m.f)}</div>
    <button className="btn" onClick={add}>إضافة إلى {MEALS.find((x) => x.id === meal)?.label}</button></Sheet>); }
  return (<Sheet title={`إضافة إلى ${MEALS.find((x) => x.id === meal)?.label}`} onClose={onClose}>
    <div className="search"><LuSearch /><input autoFocus placeholder="ابحث عن أكلة..." value={q} onChange={(e) => setQ(e.target.value)} /></div>
    <button className="btn ghost" onClick={() => setMk(true)}><LuPlus /> أكلة جديدة</button>
    <div className="list">{list.map((f) => (<button key={f.id} className="row" onClick={() => pick(f)}><span>{f.name}<small>{f.unit} · {round((f.kcal * f.g) / 100)} سعرة</small></span><LuChevronLeft /></button>))}
      {!list.length && <p className="muted">مفيش نتائج، اضغط "أكلة جديدة".</p>}</div></Sheet>);
}

function Diary() {
  const [d, upd] = useDiary(); const [day, setDay] = useState(new Date()); const [add, setAdd] = useState<string | null>(null); const [edit, setEdit] = useState<Entry | null>(null);
  const ds = dateStr(day); const es = d.entries.filter((e) => e.date === ds);
  const tot = es.reduce((a, e) => ({ kcal: a.kcal + e.kcal, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { kcal: 0, p: 0, c: 0, f: 0 });
  const water = d.water[ds] || 0; const shift = (n: number) => { const x = new Date(day); x.setDate(x.getDate() + n); setDay(x); };
  const isToday = ds === dateStr(new Date());
  return (<div className="screen">
    <div className="datebar"><button className="ib" onClick={() => shift(-1)}><LuChevronRight /></button>
      <b>{isToday ? "اليوم" : day.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}</b>
      <button className="ib" onClick={() => shift(1)}><LuChevronLeft /></button></div>
    <div className="card top"><Ring eaten={tot.kcal} goal={d.goal.kcal} />
      <div className="top-r"><div className="kv"><span>الهدف</span><b>{d.goal.kcal}</b></div><div className="kv"><span>أكلت</span><b>{round(tot.kcal)}</b></div></div></div>
    <div className="card"><Macro label="كارب" v={tot.c} g={d.goal.c} cls="c" /><Macro label="بروتين" v={tot.p} g={d.goal.p} cls="p" /><Macro label="دهون" v={tot.f} g={d.goal.f} cls="f" /></div>
    {MEALS.map((m) => { const items = es.filter((e) => e.meal === m.id); return (
      <div className="card" key={m.id}><div className="meal-h"><b>{m.label}</b><span>{round(items.reduce((a, e) => a + e.kcal, 0))} سعرة</span></div>
        {items.map((e) => (<button key={e.id} className="row" onClick={() => setEdit(e)}><span>{e.name}<small>{e.grams} جم · ب {round(e.p)} ك {round(e.c)} د {round(e.f)}</small></span><b>{round(e.kcal)}</b></button>))}
        <button className="add" onClick={() => setAdd(m.id)}><LuPlus /> إضافة أكل</button></div>); })}
    <div className="card water"><div className="meal-h"><b><LuDroplets /> الماء</b><span>{water} / {d.goal.water} مل</span></div>
      <div className="wrow"><button className="chip" onClick={() => upd((x) => ({ ...x, water: { ...x.water, [ds]: Math.max(0, water - 250) } }))}>−250</button>
        <div className="bar grow"><i className="w" style={{ width: Math.min(100, (water / d.goal.water) * 100) + "%" }} /></div>
        <button className="chip on" onClick={() => upd((x) => ({ ...x, water: { ...x.water, [ds]: water + 250 } }))}>+250</button></div></div>
    {add && <AddFood meal={add} date={ds} foods={[...d.custom, ...BASE_FOODS]} onClose={() => setAdd(null)}
      onAddCustom={(f) => upd((x) => ({ ...x, custom: [f, ...x.custom] }))} onAdd={(e) => upd((x) => ({ ...x, seq: x.seq + 1, entries: [...x.entries, { ...e, id: x.seq + 1 }] }))} />}
    {edit && <Sheet title={edit.name} onClose={() => setEdit(null)}>
      <Num label="الكمية بالجرام" value={edit.grams} set={(g) => setEdit({ ...edit, grams: g, kcal: (edit.kcal / Math.max(edit.grams, 1)) * g, p: (edit.p / Math.max(edit.grams, 1)) * g, c: (edit.c / Math.max(edit.grams, 1)) * g, f: (edit.f / Math.max(edit.grams, 1)) * g })} />
      <div className="sum"><b>{round(edit.kcal)}</b> سعرة · ب {round(edit.p)} · ك {edit.c.toFixed(1)} · د {round(edit.f)}</div>
      <div className="grid2"><button className="btn" onClick={() => { upd((x) => ({ ...x, entries: x.entries.map((e) => (e.id === edit.id ? edit : e)) })); setEdit(null); }}>حفظ التعديل</button>
        <button className="btn danger" onClick={() => { upd((x) => ({ ...x, entries: x.entries.filter((e) => e.id !== edit.id) })); setEdit(null); }}><LuTrash2 /> حذف</button></div></Sheet>}
  </div>);
}

function Me() {
  const [d, upd] = useDiary(); const [g, setG] = useState<Goal>(d.goal);
  const kcalFromMacros = round(g.p * 4 + g.c * 4 + g.f * 9);
  return (<div className="screen"><h2 className="h">أهدافي</h2>
    <div className="card"><Num label="السعرات اليومية" value={g.kcal} set={(n) => setG({ ...g, kcal: n })} />
      <div className="grid2"><Num label="كارب (جم)" value={g.c} set={(n) => setG({ ...g, c: n })} /><Num label="بروتين (جم)" value={g.p} set={(n) => setG({ ...g, p: n })} />
        <Num label="دهون (جم)" value={g.f} set={(n) => setG({ ...g, f: n })} /><Num label="الماء (مل)" value={g.water} set={(n) => setG({ ...g, water: n })} /></div>
      <p className="muted">مجموع الماكروز ≈ {kcalFromMacros} سعرة</p>
      <div className="grid2"><button className="btn" onClick={() => upd((x) => ({ ...x, goal: g }))}>حفظ الأهداف</button>
        <button className="btn ghost" onClick={() => setG({ ...g, kcal: kcalFromMacros })}>اضبط السعرات من الماكروز</button></div></div>
    <BackupPanel /></div>);
}

export default function Shell() {
  const [tab, setTab] = useState<Tab>("diary");
  const T = [{ id: "diary", l: "اليوميات", I: LuBookOpen }, { id: "plan", l: "الخطة والتمارين", I: LuDumbbell }, { id: "me", l: "أهدافي", I: LuUser }] as const;
  return (<div className="shell"><div className="content">{tab === "diary" ? <Diary /> : tab === "plan" ? <HomePage /> : <Me />}</div>
    <nav className="tabbar">{T.map(({ id, l, I }) => (<button key={id} className={tab === id ? "on" : ""} onClick={() => setTab(id as Tab)}><I /><span>{l}</span></button>))}</nav></div>);
}
