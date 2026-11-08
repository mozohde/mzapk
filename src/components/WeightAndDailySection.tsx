"use client";

import React, { useState } from "react";
import { ATHLETE_PROFILE } from "@/lib/plan-data";
import {
  Scale,
  Droplets,
  CheckCircle2,
  Plus,
  Trash2,
  TrendingDown,
  Target,
  ShieldCheck,
  Sparkles,
  Calendar,
  Award,
} from "lucide-react";

export interface WeightLogItem {
  id: number;
  weight: number;
  waistCm: number | null;
  loggedAt: string;
  note: string | null;
}

export interface DailyLogData {
  id?: number;
  date: string;
  fastingProtocol: string;
  fastingHoursCompleted: number;
  waterMl: number;
  fastingCompleted: boolean;
  stoodInClass: boolean;
  noCarbsOpened: boolean;
  electrolyteDrink: boolean;
  appleCiderVinegar: boolean;
  workoutCompleted: boolean;
  magnesiumAndSleep: boolean;
  meal1Summary: string;
  meal2Summary: string;
  notes: string;
}

interface WeightAndDailySectionProps {
  weights: WeightLogItem[];
  todayLog: DailyLogData;
  onWeightAdded: (item: WeightLogItem) => void;
  onWeightDeleted: (id: number) => void;
  onDailyUpdated: (updated: DailyLogData) => void;
}

export default function WeightAndDailySection({
  weights,
  todayLog,
  onWeightAdded,
  onWeightDeleted,
  onDailyUpdated,
}: WeightAndDailySectionProps) {
  const [newWeight, setNewWeight] = useState("");
  const [newWaist, setNewWaist] = useState("");
  const [newDate, setNewDate] = useState(
    () => new Date().toISOString().split("T")[0]
  );
  const [newNote, setNewNote] = useState("");
  const [savingWeight, setSavingWeight] = useState(false);

  const [meal1Input, setMeal1Input] = useState(todayLog.meal1Summary || "");
  const [meal2Input, setMeal2Input] = useState(todayLog.meal2Summary || "");
  const [dailyNotesInput, setDailyNotesInput] = useState(todayLog.notes || "");
  const [savingMeals, setSavingMeals] = useState(false);

  const currentWeight =
    weights.length > 0
      ? weights[weights.length - 1].weight
      : ATHLETE_PROFILE.startWeightKg;

  const totalLostSoFar = Math.max(
    0,
    Number((ATHLETE_PROFILE.startWeightKg - currentWeight).toFixed(1))
  );
  const remainingToOfficialPass = Math.max(
    0,
    Number((currentWeight - ATHLETE_PROFILE.officialPassingWeightKg).toFixed(1))
  );
  const remainingToSafeTarget = Math.max(
    0,
    Number((currentWeight - ATHLETE_PROFILE.safeTargetWeightKg).toFixed(1))
  );

  const heightMeters = ATHLETE_PROFILE.heightCm / 100;
  const currentBmi = (currentWeight / (heightMeters * heightMeters)).toFixed(1);

  const handleAddWeight = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWeight) return;
    setSavingWeight(true);
    try {
      const res = await fetch("/api/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_weight",
          weight: parseFloat(newWeight),
          waistCm: newWaist ? parseFloat(newWaist) : null,
          loggedAt: newDate,
          note: newNote.trim() || "قياس وزن دوري على الميزان الصباحي",
        }),
      });
      const data = await res.json();
      if (data.item) {
        onWeightAdded(data.item);
        setNewWeight("");
        setNewWaist("");
        setNewNote("");
      }
    } finally {
      setSavingWeight(false);
    }
  };

  const toggleHabit = async (field: keyof DailyLogData) => {
    const nextValue = !todayLog[field];
    const optimistic = { ...todayLog, [field]: nextValue };
    onDailyUpdated(optimistic);

    const res = await fetch("/api/tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_daily",
        date: todayLog.date,
        [field]: nextValue,
      }),
    });
    const data = await res.json();
    if (data.todayLog) {
      onDailyUpdated(data.todayLog);
    }
  };

  const updateWater = async (deltaMl: number) => {
    const nextWater = Math.max(0, todayLog.waterMl + deltaMl);
    const optimistic = { ...todayLog, waterMl: nextWater };
    onDailyUpdated(optimistic);

    const res = await fetch("/api/tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_daily",
        date: todayLog.date,
        waterMl: nextWater,
      }),
    });
    const data = await res.json();
    if (data.todayLog) {
      onDailyUpdated(data.todayLog);
    }
  };

  const handleSaveMealsAndNotes = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingMeals(true);
    try {
      const res = await fetch("/api/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_daily",
          date: todayLog.date,
          meal1Summary: meal1Input,
          meal2Summary: meal2Input,
          notes: dailyNotesInput,
        }),
      });
      const data = await res.json();
      if (data.todayLog) {
        onDailyUpdated(data.todayLog);
      }
    } finally {
      setSavingMeals(false);
    }
  };

  const habitsList: {
    key: keyof DailyLogData;
    title: string;
    subtitle: string;
    badge: string;
  }[] = [
    {
      key: "fastingCompleted",
      title: "إتمام الصيام المتقطع (بدون سكر نهائياً ولا سكر دايت)",
      subtitle: "مسموح فقط الماء، الشاي، القهوة السادة، اليانسون، الشاي الأخضر",
      badge: "حرق الدهون المخزنة",
    },
    {
      key: "stoodInClass",
      title: "الوقوف والحركة المستمرة في الفصل والمعمل (7 ص - 1 م)",
      subtitle: "نصيحة المدرس الذهبية: الشرح واقفاً يحرق مئات السعرات أثناء الصيام",
      badge: "ميزة المدرس",
    },
    {
      key: "noCarbsOpened",
      title: "التزام عسكري: صفر عيش أو رز أو مكرونة أو بطاطس أو حلويات",
      subtitle: "الأكل بالمعلقة من طبيخ البيت المسموح + سلطة الكرنب والخيار والجرجير",
      badge: "خط أحمر",
    },
    {
      key: "electrolyteDrink",
      title: "مشروب الطاقة الطبيعي الساعة 4:00 عصراً (قبل الجري بـ 30 دقيقة)",
      subtitle: "كوب ماء + ربع ملعقة ملح صغيرة + عصرة ليمونة لمنع الدوخة والهبوط",
      badge: "طاقة التمرين",
    },
    {
      key: "appleCiderVinegar",
      title: "كوب ماء بملعقة كبيرة خل تفاح (أو خل بلدي) بعد الغدا والعشا",
      subtitle: "يسرع الحرق ويمنع ثبات الوزن ويحسن حساسية الإنسولين",
      badge: "كسر الثبات",
    },
    {
      key: "workoutCompleted",
      title: "إنجاز تمرين اليوم (جري الفواصل + 4 دوائر ضغط وبطن وسكوات في البيت)",
      subtitle: "التمرين على السجادة بعد العودة من الجري مباشرة والجسم ساخن",
      badge: "لياقة الاختبار",
    },
    {
      key: "magnesiumAndSleep",
      title: "حباية «ماغنيسيوم بلس» قبل النوم + النوم الساعة 10-11 مساءً",
      subtitle: "يمنع الشد العضلي ويخفض الكورتيزول اللي بيحبس مية في الجسم",
      badge: "استشفاء ليلي",
    },
  ];

  const completedHabitsCount = habitsList.filter((h) =>
    Boolean(todayLog[h.key])
  ).length;

  return (
    <div className="space-y-8">
      {/* Top Summary Cards: The Army Scale Equation */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>الوزن الحالي المسجل</span>
            <Scale className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-white">
            {currentWeight.toFixed(1)}{" "}
            <span className="text-sm font-normal text-slate-400">كجم</span>
          </div>
          <div className="mt-1 text-xs text-emerald-400">
            البداية: 96.0 كجم (نزول {totalLostSoFar} كجم حتى الآن)
          </div>
        </div>

        <div className="rounded-2xl border border-amber-500/30 bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-xs text-amber-300">
            <span>حد النجاح الرسمي في الجيش</span>
            <ShieldCheck className="h-4 w-4 text-amber-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-amber-400">
            80.0 <span className="text-sm font-normal text-slate-400">كجم</span>
          </div>
          <div className="mt-1 text-xs text-slate-300">
            طولك 175 سم (المثالي 75 + 5 كجم سماح رسمي) • متبقي{" "}
            <strong className="font-mono text-white">
              {remainingToOfficialPass} كجم
            </strong>
          </div>
        </div>

        <div className="rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-xs text-emerald-300">
            <span>الوزن الآمن المستهدف (المضمون)</span>
            <Target className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-emerald-400">
            77.5 <span className="text-sm font-normal text-slate-400">كجم</span>
          </div>
          <div className="mt-1 text-xs text-slate-300">
            للعب على المضمون وفرق الميزان • متبقي{" "}
            <strong className="font-mono text-white">
              {remainingToSafeTarget} كجم
            </strong>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>مؤشر كتلة الجسم (BMI)</span>
            <TrendingDown className="h-4 w-4 text-sky-400" />
          </div>
          <div className="mt-2 font-mono text-3xl font-black text-sky-400">
            {currentBmi}
          </div>
          <div className="mt-1 text-xs text-slate-400">
            تشبيه أنبوبة البوتاجاز: تم التخلص من{" "}
            <strong className="text-emerald-400">
              {Math.round((totalLostSoFar / 18) * 100)}%
            </strong>{" "}
            من الحمل الزائد!
          </div>
        </div>
      </div>

      {/* Main Grid: Weight Trajectory Chart + Log Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* SVG Weight Curve Chart */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-8">
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <div>
              <h3 className="text-lg font-bold text-white">
                منحنى نزول الوزن نحو خط النجاح العسكري (96 كجم ← 78 كجم)
              </h3>
              <p className="text-xs text-slate-400">
                أول أسبوعين: نزول 4-6 كجم (مية محبوسة ودهون) • الشهر الأول: 8-10 كجم • آخر شهر 1: 76-78 كجم
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex items-center gap-1 text-emerald-400">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                وزنك الفعلي
              </span>
              <span className="inline-flex items-center gap-1 text-amber-400">
                <span className="h-0.5 w-4 bg-amber-400" />
                نجاح رسمي (80 كجم)
              </span>
            </div>
          </div>

          <WeightTrajectorySvg weights={weights} />

          {/* Expected Phases Strip */}
          <div className="grid grid-cols-1 gap-3 pt-2 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-xs font-bold text-emerald-400">
                المرحلة 1: أول أسبوعين (16:8)
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                نزول 4 إلى 6 كيلو (96 ← 90 كجم)
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                خروج المية المحبوسة وبداية حرق الدهون — دفعة معنوية رهيبة!
              </p>
            </div>
            <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-3">
              <div className="text-xs font-bold text-sky-400">
                المرحلة 2: نهاية الشهر الأول (18:6 / 19:5)
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                نزول 8 إلى 10 كيلو (90 ← 86 كجم)
              </div>
              <p className="mt-1 text-[11px] text-slate-400">
                فرق واضح جداً في المقاسات وخفة الحركة في الجري والعقلة.
              </p>
            </div>
            <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-3">
              <div className="text-xs font-bold text-amber-400">
                المرحلة 3: آخر شهر 1 (يوم الميزان)
              </div>
              <div className="mt-1 font-mono text-sm font-bold text-white">
                الوصول إلى 76 - 78 كجم
              </div>
              <p className="mt-1 text-[11px] text-slate-300">
                تحت حد الـ 80 كجم الرسمي بـ 2-3 كيلو أمان ولياقة أعلى من شباب 20 سنة!
              </p>
            </div>
          </div>
        </div>

        {/* Log Weight Form & History */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-4">
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            <Plus className="h-5 w-5 text-emerald-400" />
            تسجيل ميزان جديد
          </h3>
          <form onSubmit={handleAddWeight} className="space-y-3">
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  الوزن (كجم) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="50"
                  max="150"
                  required
                  placeholder="91.5"
                  value={newWeight}
                  onChange={(e) => setNewWeight(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  محيط الوسط (سم)
                </label>
                <input
                  type="number"
                  step="0.5"
                  placeholder="98"
                  value={newWaist}
                  onChange={(e) => setNewWaist(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                تاريخ القياس
              </label>
              <input
                type="date"
                value={newDate}
                onChange={(e) => setNewDate(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                ملاحظة مع القياس
              </label>
              <input
                type="text"
                placeholder="مثال: ميزان الصباح على معدة فاضية"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={savingWeight}
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              {savingWeight ? "جاري الحفظ..." : "تسجيل الوزن في قاعدة البيانات"}
            </button>
          </form>

          {/* Weight History List */}
          <div className="border-t border-slate-800 pt-3">
            <div className="mb-2 text-xs font-bold text-slate-300">
              سجل القياسات السابقة ({weights.length}):
            </div>
            <div className="max-h-48 space-y-2 overflow-y-auto pl-1">
              {[...weights].reverse().map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-black text-emerald-400">
                        {w.weight.toFixed(1)} كجم
                      </span>
                      {w.waistCm && (
                        <span className="font-mono text-[11px] text-amber-400">
                          (وسط: {w.waistCm} سم)
                        </span>
                      )}
                      <span className="font-mono text-[10px] text-slate-400">
                        {w.loggedAt}
                      </span>
                    </div>
                    {w.note && (
                      <p className="mt-0.5 text-[11px] text-slate-400">
                        {w.note}
                      </p>
                    )}
                  </div>
                  {weights.length > 1 && (
                    <button
                      type="button"
                      onClick={async () => {
                        await fetch("/api/tracker", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "delete_weight",
                            id: w.id,
                          }),
                        });
                        onWeightDeleted(w.id);
                      }}
                      className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-500/10 hover:text-rose-400"
                      title="حذف القياس"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Daily Checklists & Water Tracker */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* 7 Military Habits Checklist */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                قائمة الانضباط العسكري اليومية ({completedHabitsCount} / 7 مكتمل)
              </h3>
              <p className="text-xs text-slate-400">
                علّم على كل بند تنجزه اليوم — الالتزام 100% هو سر نزول الـ 18 كيلو في الموعد
              </p>
            </div>
            <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 font-mono text-sm font-black text-emerald-400">
              {Math.round((completedHabitsCount / 7) * 100)}%
            </span>
          </div>

          <div className="space-y-2.5">
            {habitsList.map((habit) => {
              const checked = Boolean(todayLog[habit.key]);
              return (
                <button
                  key={habit.key}
                  type="button"
                  onClick={() => toggleHabit(habit.key)}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-3.5 text-right transition ${
                    checked
                      ? "border-emerald-500/50 bg-emerald-500/10"
                      : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                        checked
                          ? "border-emerald-400 bg-emerald-500 text-slate-950"
                          : "border-slate-600 bg-slate-900"
                      }`}
                    >
                      {checked && <span className="text-xs font-black">✓</span>}
                    </div>
                    <div>
                      <div
                        className={`text-sm font-bold ${
                          checked ? "text-emerald-300" : "text-white"
                        }`}
                      >
                        {habit.title}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-400">
                        {habit.subtitle}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-md bg-slate-800 px-2 py-0.5 text-[10px] font-bold text-amber-400">
                    {habit.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Water Hydration + Daily Meals Journal */}
        <div className="space-y-6 lg:col-span-5">
          {/* 3-Liter Water Tracker */}
          <div className="rounded-2xl border border-sky-500/30 bg-slate-900/90 p-6">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-lg font-bold text-white">
                <Droplets className="h-5 w-5 text-sky-400" />
                عداد شرب الماء اليومي (الهدف 3 لتر+)
              </h3>
              <span className="font-mono text-lg font-black text-sky-400">
                {(todayLog.waterMl / 1000).toFixed(2)} / 3.0 L
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-400">
              أساسي لمنع «إنفلونزا الكيتو» والصداع وتعويض السوائل أثناء الشرح في المدرسة والجري
            </p>

            {/* Water Progress Bar */}
            <div className="my-4 h-4 w-full overflow-hidden rounded-full bg-slate-950 p-0.5">
              <div
                className="h-full rounded-full bg-gradient-to-l from-sky-400 to-emerald-400 transition-all duration-300"
                style={{
                  width: `${Math.min(100, Math.round((todayLog.waterMl / 3000) * 100))}%`,
                }}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateWater(250)}
                className="flex-1 rounded-xl bg-sky-500/20 py-2.5 text-xs font-bold text-sky-300 border border-sky-500/40 transition hover:bg-sky-500 hover:text-slate-950"
              >
                + كوب ماء (250 مل)
              </button>
              <button
                type="button"
                onClick={() => updateWater(500)}
                className="flex-1 rounded-xl bg-emerald-500/20 py-2.5 text-xs font-bold text-emerald-300 border border-emerald-500/40 transition hover:bg-emerald-500 hover:text-slate-950"
              >
                + زجاجة (500 مل)
              </button>
              <button
                type="button"
                onClick={() => updateWater(-250)}
                className="rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-700"
              >
                -250
              </button>
            </div>
          </div>

          {/* Daily Meals & Notes Log Form */}
          <form
            onSubmit={handleSaveMealsAndNotes}
            className="space-y-3.5 rounded-2xl border border-slate-800 bg-slate-900/90 p-6"
          >
            <h3 className="flex items-center gap-2 text-base font-bold text-white">
              <Calendar className="h-5 w-5 text-emerald-400" />
              دفتر وجبات وملاحظات اليوم ({todayLog.date})
            </h3>
            <div>
              <label className="mb-1 block text-xs font-semibold text-emerald-400">
                الوجبة الأولى (الساعة 2:00 ظهراً بعد العودة من المدرسة):
              </label>
              <input
                type="text"
                value={meal1Input}
                onChange={(e) => setMeal1Input(e.target.value)}
                placeholder="مثال: ربع فرخة + بامية بالمعلقة + سلطة كرنب كبيرة"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-sky-400">
                الوجبة الثانية والأخيرة (الساعة 7:00 مساءً - العشاء):
              </label>
              <input
                type="text"
                value={meal2Input}
                onChange={(e) => setMeal2Input(e.target.value)}
                placeholder="مثال: طبق جبنة قريش بالكمون والشطة + خيار وطماطماية"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-300">
                ملاحظات اليوم ومستوى النشاط:
              </label>
              <textarea
                rows={2}
                value={dailyNotesInput}
                onChange={(e) => setDailyNotesInput(e.target.value)}
                placeholder="اكتب ملاحظاتك عن الطاقة في الحصص أو الجري..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 p-2.5 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={savingMeals}
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              {savingMeals ? "جاري الحفظ..." : "حفظ سجل وجبات وملاحظات اليوم"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function WeightTrajectorySvg({ weights }: { weights: WeightLogItem[] }) {
  const minW = 74;
  const maxW = 98;
  const width = 680;
  const height = 220;
  const padLeft = 42;
  const padRight = 24;
  const padTop = 20;
  const padBottom = 32;

  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const yForWeight = (w: number) => {
    const clamped = Math.max(minW, Math.min(maxW, w));
    return padTop + ((maxW - clamped) / (maxW - minW)) * plotH;
  };

  const points =
    weights.length > 0
      ? weights.map((item, idx) => {
          const x =
            weights.length === 1
              ? padLeft + plotW / 2
              : padLeft + (idx / (weights.length - 1)) * plotW;
          const y = yForWeight(item.weight);
          return { x, y, ...item };
        })
      : [{ x: padLeft, y: yForWeight(96), weight: 96, loggedAt: "البداية", id: 0 }];

  const polylinePoints = points.map((p) => `${p.x},${p.y}`).join(" ");
  const yPass80 = yForWeight(80);
  const yTarget78 = yForWeight(77.5);

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-950/90 p-3">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full min-w-[480px]">
        {/* Grid lines */}
        {[96, 90, 85, 80, 77.5].map((val) => {
          const y = yForWeight(val);
          return (
            <g key={val}>
              <line
                x1={padLeft}
                y1={y}
                x2={width - padRight}
                y2={y}
                stroke={
                  val === 80
                    ? "#f59e0b"
                    : val === 77.5
                    ? "#10b981"
                    : "#1e293b"
                }
                strokeWidth={val === 80 || val === 77.5 ? "1.8" : "1"}
                strokeDasharray={val === 80 || val === 77.5 ? "6 4" : undefined}
              />
              <text
                x={padLeft - 6}
                y={y + 4}
                textAnchor="end"
                fill={
                  val === 80
                    ? "#f59e0b"
                    : val === 77.5
                    ? "#10b981"
                    : "#64748b"
                }
                fontSize="10"
                fontFamily="monospace"
                fontWeight="bold"
              >
                {val}
              </text>
            </g>
          );
        })}

        {/* Labels for 80kg Official Pass & 77.5kg Safe Target */}
        <text
          x={width - padRight - 6}
          y={yPass80 - 5}
          textAnchor="end"
          fill="#f59e0b"
          fontSize="10"
          fontWeight="bold"
        >
          حد النجاح الرسمي في الجيش (80 كجم)
        </text>
        <text
          x={width - padRight - 6}
          y={yTarget78 + 13}
          textAnchor="end"
          fill="#10b981"
          fontSize="10"
          fontWeight="bold"
        >
          الوزن الآمن المستهدف (77.5 كجم)
        </text>

        {/* Actual Weight Line */}
        {points.length > 1 && (
          <polyline
            fill="none"
            stroke="#10b981"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            points={polylinePoints}
          />
        )}

        {/* Data Points */}
        {points.map((pt, i) => (
          <g key={i}>
            <circle
              cx={pt.x}
              cy={pt.y}
              r="5.5"
              fill="#022c22"
              stroke="#10b981"
              strokeWidth="3"
            />
            <text
              x={pt.x}
              y={pt.y - 10}
              textAnchor="middle"
              fill="#f8fafc"
              fontSize="11"
              fontFamily="monospace"
              fontWeight="bold"
            >
              {pt.weight}kg
            </text>
            <text
              x={pt.x}
              y={height - 8}
              textAnchor="middle"
              fill="#94a3b8"
              fontSize="9.5"
              fontFamily="monospace"
            >
              {pt.loggedAt.slice(5)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}
