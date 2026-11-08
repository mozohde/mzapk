"use client";

import React, { useEffect, useState, useCallback } from "react";
import { ATHLETE_PROFILE } from "@/lib/plan-data";
import CommandDashboardSection from "@/components/CommandDashboardSection";
import NutritionRecipesSection, {
  RecipeItem,
} from "@/components/NutritionRecipesSection";
import WorkoutsBootcampSection, {
  WorkoutLogItem,
} from "@/components/WorkoutsBootcampSection";
import WeightAndDailySection, {
  WeightLogItem,
  DailyLogData,
} from "@/components/WeightAndDailySection";
import BackupPanel from "@/components/BackupPanel";
import ShoppingListSection, {
  ShoppingItemData,
} from "@/components/ShoppingListSection";
import {
  Shield,
  LayoutDashboard,
  Utensils,
  Dumbbell,
  Scale,
  ShoppingCart,
  Flame,
  Droplets,
  Clock,
  Layers,
  Award,
  CheckCircle2,
} from "lucide-react";

const DEFAULT_DAILY_LOG: DailyLogData = {
  date: new Date().toISOString().split("T")[0],
  fastingProtocol: "19:5",
  fastingHoursCompleted: 19,
  waterMl: 2000,
  fastingCompleted: true,
  stoodInClass: true,
  noCarbsOpened: true,
  electrolyteDrink: true,
  appleCiderVinegar: false,
  workoutCompleted: false,
  magnesiumAndSleep: false,
  meal1Summary: "",
  meal2Summary: "",
  notes: "",
};

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [loading, setLoading] = useState<boolean>(true);

  const [weights, setWeights] = useState<WeightLogItem[]>([]);
  const [todayLog, setTodayLog] = useState<DailyLogData>(DEFAULT_DAILY_LOG);
  const [workouts, setWorkouts] = useState<WorkoutLogItem[]>([]);
  const [shopping, setShopping] = useState<ShoppingItemData[]>([]);
  const [recipes, setRecipes] = useState<RecipeItem[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const fetchAllData = useCallback(async () => {
    try {
      const res = await fetch("/api/tracker");
      const data = await res.json();
      if (data.weights) setWeights(data.weights);
      if (data.todayLog) setTodayLog(data.todayLog);
      if (data.workouts) setWorkouts(data.workouts);
      if (data.shopping) setShopping(data.shopping);
      if (data.recipes) setRecipes(data.recipes);
    } catch (e) {
      console.error("Failed to fetch tracker data:", e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const currentWeight =
    weights.length > 0
      ? weights[weights.length - 1].weight
      : ATHLETE_PROFILE.startWeightKg;

  const lostKg = Math.max(
    0,
    Number((ATHLETE_PROFILE.startWeightKg - currentWeight).toFixed(1))
  );
  const progressPercent = Math.min(
    100,
    Math.max(5, Math.round((lostKg / ATHLETE_PROFILE.totalLossGoalKg) * 100))
  );

  const handleAssignMealToday = async (
    slot: "meal1" | "meal2",
    title: string
  ) => {
    const field = slot === "meal1" ? "meal1Summary" : "meal2Summary";
    const nextLog = { ...todayLog, [field]: title };
    setTodayLog(nextLog);

    const res = await fetch("/api/tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_daily",
        date: todayLog.date,
        [field]: title,
      }),
    });
    const data = await res.json();
    if (data.todayLog) {
      setTodayLog(data.todayLog);
    }
    showToast(
      `تم اعتماد "${title}" كـ ${
        slot === "meal1" ? "وجبة الغداء (2 ظهراً)" : "وجبة العشاء (7 مساءً)"
      }`
    );
  };

  const navItems = [
    {
      id: "dashboard",
      label: "خطة اليوم والصيام",
      icon: LayoutDashboard,
      badge: todayLog.fastingProtocol,
    },
    {
      id: "nutrition",
      label: "الأكل والوصفات",
      icon: Utensils,
      badge: `${recipes.length}`,
    },
    {
      id: "workouts",
      label: "الرياضة والتمارين (GIF + فيديو)",
      icon: Dumbbell,
      badge: "6 تمارين",
    },
    {
      id: "weight_daily",
      label: "المتابعة اليومية والوزن",
      icon: Scale,
      badge: `${currentWeight} كجم`,
    },
    {
      id: "shopping",
      label: "المشتريات الأسبوعية",
      icon: ShoppingCart,
      badge: `${shopping.filter((s) => s.checked).length}/${shopping.length}`,
    },
    {
      id: "all",
      label: "عرض الخطة بالكامل",
      icon: Layers,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-50">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-5 left-5 z-50 flex items-center gap-2 rounded-xl border border-emerald-400 bg-slate-900/95 px-4 py-3 text-xs font-bold text-emerald-300 shadow-2xl backdrop-blur-md">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toastMsg}
        </div>
      )}

      {/* Top Tactical Command Header */}
      <header className="border-b border-slate-800/90 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6">
          <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
            {/* Brand & Mission Title */}
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 shadow-lg shadow-emerald-500/20">
                <Shield className="h-6 w-6" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-lg font-black text-white sm:text-xl">
                    تحدي الـ 78 كجم • اجتياز اختبار الجيش واللياقة
                  </h1>
                  <span className="rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                    كيتو بيتي اقتصادي + صيام متقطع
                  </span>
                </div>
                <p className="text-xs text-slate-400">
                  الطول 175 سم • البداية 96 كجم • النجاح الرسمي 80 كجم • الهدف الآمن 77-78 كجم (آخر شهر 1)
                </p>
              </div>
            </div>

            {/* Live Status Pills */}
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5">
                <Scale className="h-4 w-4 text-emerald-400" />
                <span className="text-slate-400">الوزن:</span>
                <span className="font-mono font-black text-white">
                  {currentWeight.toFixed(1)} كجم
                </span>
                <span className="text-[11px] font-bold text-emerald-400">
                  (-{lostKg})
                </span>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5">
                <Clock className="h-4 w-4 text-amber-400" />
                <span className="text-slate-400">الصيام:</span>
                <span className="font-mono font-bold text-amber-400">
                  {todayLog.fastingProtocol}
                </span>
              </div>

              <div className="flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5">
                <Droplets className="h-4 w-4 text-sky-400" />
                <span className="text-slate-400">الماء:</span>
                <span className="font-mono font-bold text-sky-400">
                  {(todayLog.waterMl / 1000).toFixed(1)}/3L
                </span>
              </div>
            </div>
          </div>

        </div>
      </header>

      {/* Sticky Navigation Tabs Bar */}
      <div className="sticky top-0 z-40 border-b border-slate-800/90 bg-slate-950/95 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-4 py-2 sm:px-6">
          <nav className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                    isActive
                      ? "bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20"
                      : "border border-slate-800/80 bg-slate-900/80 text-slate-300 hover:border-slate-700 hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                  {item.badge && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-bold ${
                        isActive
                          ? "bg-slate-950/25 text-slate-950"
                          : "bg-slate-800 text-emerald-400"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Hero Mission Progress Strip */}
      <section className="border-b border-slate-800/80 bg-gradient-to-b from-slate-900/90 to-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-emerald-500/25 bg-slate-900/75 p-4 md:flex-row md:items-center">
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-400">
                  <Award className="h-4 w-4" />
                  مبروك نجاحك في الاختبار الإلكتروني! خطوتك القادمة: اجتياز الميزان واللياقة البدنية
                </span>
              </div>
              <p className="text-xs text-slate-300">
                هدف نزول 18 كيلو (من 96 إلى 78 كجم) كأنك شايل{" "}
                <strong className="text-amber-300">أنبوبة بوتاجاز</strong> من على ضهرك ورميتها — هيخليك تجري الـ 1500 متر في 6 دقايق زي الطلقة!
              </p>
            </div>

            {/* Progress Bar 96 -> 80 -> 78 */}
            <div className="w-full md:w-80">
              <div className="mb-1 flex justify-between text-[11px] font-bold">
                <span className="text-slate-400">البداية: 96 كجم</span>
                <span className="text-amber-400">النجاح الرسمي: 80 كجم</span>
                <span className="text-emerald-400">الأمان: 77.5 كجم</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-slate-950 p-0.5 border border-slate-800">
                <div
                  className="h-full rounded-full bg-gradient-to-l from-emerald-500 to-amber-400 transition-all duration-500"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Container */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {loading ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="h-64 animate-pulse rounded-2xl border border-slate-800 bg-slate-900/60 p-6"
              />
            ))}
          </div>
        ) : (
          <div className="space-y-12">
            {(activeTab === "dashboard" || activeTab === "all") && (
              <CommandDashboardSection
                todayLog={todayLog}
                onDailyUpdated={(updated) => setTodayLog(updated)}
                onNavigateTab={(tab) => setActiveTab(tab)}
              />
            )}

            {(activeTab === "nutrition" || activeTab === "all") && (
              <NutritionRecipesSection
                recipes={recipes}
                onRecipeAdded={(newRec) => {
                  setRecipes((prev) => [...prev, newRec]);
                  showToast("تمت إضافة الوصفة الجديدة بنجاح!");
                }}
                onAssignMealToday={handleAssignMealToday}
              />
            )}

            {(activeTab === "workouts" || activeTab === "all") && (
              <WorkoutsBootcampSection
                workouts={workouts}
                onWorkoutAdded={(w) => {
                  setWorkouts((prev) => [w, ...prev]);
                  showToast("تم تسجيل تمرين اليوم وتحديث جاهزية الاختبار!");
                }}
                onWorkoutDeleted={(id) => {
                  setWorkouts((prev) => prev.filter((item) => item.id !== id));
                }}
              />
            )}

            {(activeTab === "weight_daily" || activeTab === "all") && (
              <WeightAndDailySection
                weights={weights}
                todayLog={todayLog}
                onWeightAdded={(w) => {
                  setWeights((prev) =>
                    [...prev, w].sort((a, b) =>
                      a.loggedAt.localeCompare(b.loggedAt)
                    )
                  );
                  showToast(`تم تسجيل الوزن الجديد: ${w.weight} كجم`);
                }}
                onWeightDeleted={(id) => {
                  setWeights((prev) => prev.filter((item) => item.id !== id));
                }}
                onDailyUpdated={(updated) => setTodayLog(updated)}
              />
            )}

            {(activeTab === "shopping" || activeTab === "all") && (
              <ShoppingListSection
                items={shopping}
                onItemToggled={(updated) => {
                  setShopping((prev) =>
                    prev.map((i) => (i.id === updated.id ? updated : i))
                  );
                }}
                onItemAdded={(item) => {
                  setShopping((prev) => [...prev, item]);
                  showToast(`تمت إضافة "${item.name}" لقائمة المشتريات`);
                }}
                onItemDeleted={(id) => {
                  setShopping((prev) => prev.filter((i) => i.id !== id));
                }}
                onAllReset={() => {
                  setShopping((prev) =>
                    prev.map((i) => ({ ...i, checked: false }))
                  );
                  showToast("تم تصفير قائمة المشتريات للأسبوع الجديد");
                }}
              />
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t border-slate-800/80 bg-slate-950 py-6 text-center text-xs text-slate-400">
        <div className="mx-auto max-w-7xl px-4">
          <p className="font-bold text-slate-300">
            منصة تحدي الـ 78 كجم — خطة الكيتو الاقتصادي والتأهيل العسكري المنزلي لاجتياز اختبار الكلية الحربية/الجيش للمدرسين
          </p>
          <p className="mt-1">
            التزام عسكري 100% بدون أيام فري • صيام متقطع في المدرسة • أكل من حلة البيت بالمعلقة • جري وتمارين مقاومة منزلية
          </p>
          <BackupPanel />
        </div>
      </footer>
    </div>
  );
}
