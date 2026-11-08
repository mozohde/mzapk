"use client";

import React, { useState } from "react";
import { FOOD_RULES } from "@/lib/plan-data";
import {
  Utensils,
  CheckCircle2,
  XCircle,
  Flame,
  Clock,
  Sparkles,
  Plus,
  Search,
  ShieldAlert,
  ChefHat,
  Check,
} from "lucide-react";

export interface RecipeItem {
  id: number;
  title: string;
  mealSlot: string;
  prepTimeMinutes: number;
  costLevel: string;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  calories: number;
  ingredients: string[];
  instructions: string;
  coachTip: string;
}

interface NutritionRecipesSectionProps {
  recipes: RecipeItem[];
  onRecipeAdded: (recipe: RecipeItem) => void;
  onAssignMealToday: (slot: "meal1" | "meal2", title: string) => Promise<void>;
}

export default function NutritionRecipesSection({
  recipes,
  onRecipeAdded,
  onAssignMealToday,
}: NutritionRecipesSectionProps) {
  const [selectedSlot, setSelectedSlot] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [assignedFeedback, setAssignedFeedback] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Add Recipe Form State
  const [newTitle, setNewTitle] = useState("");
  const [newSlot, setNewSlot] = useState("meal1_2pm");
  const [newPrep, setNewPrep] = useState("15");
  const [newCost, setNewCost] = useState("من حلة البيت");
  const [newProtein, setNewProtein] = useState("40");
  const [newCarbs, setNewCarbs] = useState("5");
  const [newFat, setNewFat] = useState("16");
  const [newCalories, setNewCalories] = useState("330");
  const [newIngredients, setNewIngredients] = useState("");
  const [newInstructions, setNewInstructions] = useState("");
  const [newCoachTip, setNewCoachTip] = useState("");
  const [savingRecipe, setSavingRecipe] = useState(false);

  const slotLabels: Record<string, { label: string; color: string }> = {
    meal1_2pm: {
      label: "الوجبة الأولى (2:00 ظهراً - الغداء)",
      color: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    meal2_7pm: {
      label: "الوجبة الثانية (7:00 مساءً - العشاء)",
      color: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    },
    emergency_snack: {
      label: "مشروب الطاقة / سناك الطوارئ (4:00 عصراً)",
      color: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    pre_exam_carb: {
      label: "شحن الجليكوجين (آخر 3 أيام قبل الاختبار فقط!)",
      color: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    },
  };

  const filteredRecipes = recipes.filter((r) => {
    const matchesSlot = selectedSlot === "all" || r.mealSlot === selectedSlot;
    const matchesSearch =
      !searchQuery.trim() ||
      r.title.includes(searchQuery) ||
      r.ingredients.some((i) => i.includes(searchQuery)) ||
      r.instructions.includes(searchQuery);
    return matchesSlot && matchesSearch;
  });

  const handleCreateRecipe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newIngredients.trim()) return;
    setSavingRecipe(true);
    try {
      const res = await fetch("/api/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_recipe",
          title: newTitle,
          mealSlot: newSlot,
          prepTimeMinutes: Number(newPrep),
          costLevel: newCost,
          proteinGrams: Number(newProtein),
          carbsGrams: Number(newCarbs),
          fatGrams: Number(newFat),
          calories: Number(newCalories),
          ingredients: newIngredients,
          instructions: newInstructions,
          coachTip: newCoachTip,
        }),
      });
      const data = await res.json();
      if (data.recipe) {
        onRecipeAdded(data.recipe);
        setNewTitle("");
        setNewIngredients("");
        setNewInstructions("");
        setNewCoachTip("");
        setShowAddForm(false);
      }
    } finally {
      setSavingRecipe(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header Banner: Modified High-Protein Economic Keto Philosophy */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-l from-slate-900 via-slate-900 to-emerald-950/60 p-6 shadow-xl">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
              <ChefHat className="h-4 w-4" />
              لو كارب وكيتو اقتصادي من حلة البيت + صيام متقطع
            </span>
            <h2 className="text-2xl font-extrabold text-white md:text-3xl">
              خطة الأكل والوصفات الاقتصادية لحرق 18 كجم
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              القاعدة الذهبية:{" "}
              <strong className="text-emerald-400">
                نقلل الدهون المضافة شوية ونعلي البروتين
              </strong>{" "}
              عشان نجبر جسمك يحرق من الدهون المتخزنة فيه مش الدهون اللي بتاكلها!
              تأكل وجبتين فقط (الساعة 2 ظهراً من أكل البيت بالمعلقة بدون عيش أو رز، والساعة 7 مساءً عشاء اقتصادي سريع).
            </p>
          </div>
          <div className="flex flex-col gap-2 rounded-xl border border-slate-700/80 bg-slate-950/85 p-4 text-xs">
            <div className="font-bold text-amber-400">
              🔥 تريكة خل التفاح لتسريع الحرق:
            </div>
            <p className="text-slate-300">
              معلقة كبيرة خل تفاح (أو خل بلدي من العطار) على كوباية مية بعد الغدا وبعد العشا مباشرة — تمنع ثبات الوزن وتضبط سكر الدم!
            </p>
          </div>
        </div>
      </div>

      {/* Section A: Recipes Library ("من حلة البيت") */}
      <div className="space-y-5">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-xl font-bold text-white">
              <Utensils className="h-5 w-5 text-emerald-400" />
              مكتبة الوجبات والوصفات المناسبة للريجيم ({filteredRecipes.length} وصفات)
            </h3>
            <p className="text-sm text-slate-400">
              وصفات مشبعة جداً، اقتصادية، ومتفصلة على مواعيد شغلك كمدرس
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="ابحث بمكون (جبنة قريش، بيض، تونة...)"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-60 rounded-xl border border-slate-700 bg-slate-900 py-2 pr-9 pl-3 text-xs text-white placeholder-slate-400 focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setShowAddForm((s) => !s)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-3.5 py-2 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              <Plus className="h-4 w-4" />
              إضافة وصفة بيتي جديدة
            </button>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: "all", label: "كل الوجبات والوصفات" },
            { id: "meal1_2pm", label: "الوجبة الأولى (2:00 ظهراً - الغداء)" },
            { id: "meal2_7pm", label: "الوجبة الثانية (7:00 مساءً - العشاء)" },
            { id: "emergency_snack", label: "مشروب الطاقة وسناك الطوارئ" },
            { id: "pre_exam_carb", label: "خدعة الـ 3 أيام قبل الاختبار" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSelectedSlot(tab.id)}
              className={`rounded-xl border px-3.5 py-2 text-xs font-bold transition ${
                selectedSlot === tab.id
                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                  : "border-slate-800 bg-slate-900 text-slate-400 hover:border-slate-700 hover:text-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Add Custom Recipe Form */}
        {showAddForm && (
          <form
            onSubmit={handleCreateRecipe}
            className="space-y-4 rounded-2xl border border-emerald-500/40 bg-slate-900 p-6 shadow-xl"
          >
            <h4 className="text-base font-bold text-white">
              إضافة وجبة كيتو اقتصادية جديدة لمكتبتك
            </h4>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  اسم الوجبة
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: طاجن لحمة بالبامية بالمعلقة + سلطة كرنب"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  توقيت الوجبة
                </label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white"
                >
                  <option value="meal1_2pm">الوجبة الأولى (2:00 ظهراً)</option>
                  <option value="meal2_7pm">الوجبة الثانية (7:00 مساءً)</option>
                  <option value="emergency_snack">سناك طوارئ / مشروب طاقة</option>
                  <option value="pre_exam_carb">شحن ما قبل الاختبار</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    وقت التحضير (دقيقة)
                  </label>
                  <input
                    type="number"
                    value={newPrep}
                    onChange={(e) => setNewPrep(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    التكلفة
                  </label>
                  <select
                    value={newCost}
                    onChange={(e) => setNewCost(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 text-sm text-white"
                  >
                    <option value="من حلة البيت">من حلة البيت</option>
                    <option value="اقتصادي جداً">اقتصادي جداً</option>
                    <option value="متوسط">متوسط</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  البروتين (جم)
                </label>
                <input
                  type="number"
                  value={newProtein}
                  onChange={(e) => setNewProtein(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  صافي الكارب (جم)
                </label>
                <input
                  type="number"
                  value={newCarbs}
                  onChange={(e) => setNewCarbs(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  الدهون الصحية (جم)
                </label>
                <input
                  type="number"
                  value={newFat}
                  onChange={(e) => setNewFat(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  السعرات الحرارية
                </label>
                <input
                  type="number"
                  value={newCalories}
                  onChange={(e) => setNewCalories(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  المكونات (كل مكون في سطر)
                </label>
                <textarea
                  rows={3}
                  required
                  placeholder={"250 جرام لحمة مسلوقة\nطبق بامية بالمعلقة\nسلطة كرنب وخيار وجرجير"}
                  value={newIngredients}
                  onChange={(e) => setNewIngredients(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 text-xs text-white"
                />
              </div>
              <div className="space-y-2">
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    طريقة التحضير والتقديم
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="تؤكل بالمعلقة بدون عيش أو أرز مع كوب ماء بخل التفاح بعدها"
                    value={newInstructions}
                    onChange={(e) => setNewInstructions(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs text-slate-300">
                    نصيحة الكوتش لهذه الوجبة
                  </label>
                  <input
                    type="text"
                    placeholder="سلطة الكرنب تمنحك شبعاً مضاعفاً"
                    value={newCoachTip}
                    onChange={(e) => setNewCoachTip(e.target.value)}
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                إلغاء
              </button>
              <button
                type="submit"
                disabled={savingRecipe}
                className="rounded-xl bg-emerald-500 px-5 py-2 text-xs font-bold text-slate-950"
              >
                {savingRecipe ? "جاري الحفظ..." : "حفظ الوصفة في قاعدة البيانات"}
              </button>
            </div>
          </form>
        )}

        {/* Recipes Cards Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {filteredRecipes.map((recipe) => {
            const slotMeta = slotLabels[recipe.mealSlot] || slotLabels.meal1_2pm;
            const isAssigned = assignedFeedback === `${recipe.id}`;
            return (
              <div
                key={recipe.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/95 p-6 shadow-lg transition hover:border-emerald-500/40"
              >
                <div>
                  {/* Top Badges */}
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`rounded-lg border px-2.5 py-1 text-xs font-bold ${slotMeta.color}`}
                    >
                      {slotMeta.label}
                    </span>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 font-semibold text-amber-300">
                        💰 {recipe.costLevel}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-slate-300">
                        <Clock className="h-3.5 w-3.5 text-emerald-400" />
                        {recipe.prepTimeMinutes} د
                      </span>
                    </div>
                  </div>

                  {/* Title */}
                  <h4 className="mb-3 text-lg font-extrabold text-white">
                    {recipe.title}
                  </h4>

                  {/* Macros Strip */}
                  <div className="mb-4 grid grid-cols-4 gap-2 rounded-xl border border-slate-800 bg-slate-950/90 p-3 text-center">
                    <div>
                      <div className="text-[10px] text-slate-400">البروتين</div>
                      <div className="font-mono text-sm font-black text-emerald-400">
                        {recipe.proteinGrams}g
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">صافي الكارب</div>
                      <div className="font-mono text-sm font-black text-sky-400">
                        {recipe.carbsGrams}g
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">الدهون</div>
                      <div className="font-mono text-sm font-black text-amber-400">
                        {recipe.fatGrams}g
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-slate-400">السعرات</div>
                      <div className="font-mono text-sm font-black text-white">
                        {recipe.calories}
                      </div>
                    </div>
                  </div>

                  {/* Ingredients */}
                  <div className="mb-3">
                    <div className="mb-1.5 text-xs font-bold text-slate-300">
                      المكونات المطلوبة:
                    </div>
                    <ul className="space-y-1 text-xs text-slate-300">
                      {recipe.ingredients.map((ing, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          <span>{ing}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Instructions */}
                  <div className="mb-3 rounded-xl bg-slate-950/70 p-3 text-xs leading-relaxed text-slate-300">
                    <strong className="text-white">طريقة التحضير والأكل: </strong>
                    {recipe.instructions}
                  </div>

                  {/* Coach Tip */}
                  {recipe.coachTip && (
                    <div className="mb-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-xs text-emerald-200">
                      <Sparkles className="ml-1 inline h-3.5 w-3.5 text-emerald-400" />
                      <strong>سر الكوتش: </strong>
                      {recipe.coachTip}
                    </div>
                  )}
                </div>

                {/* Assign to Today's Log Button */}
                <div className="flex items-center gap-2 border-t border-slate-800 pt-3">
                  <button
                    type="button"
                    onClick={async () => {
                      const targetSlot =
                        recipe.mealSlot === "meal2_7pm" ? "meal2" : "meal1";
                      await onAssignMealToday(targetSlot, recipe.title);
                      setAssignedFeedback(`${recipe.id}`);
                      setTimeout(() => setAssignedFeedback(null), 2500);
                    }}
                    className={`inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-bold transition ${
                      isAssigned
                        ? "bg-emerald-500 text-slate-950"
                        : "border border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500 hover:text-slate-950"
                    }`}
                  >
                    {isAssigned ? (
                      <>
                        <Check className="h-4 w-4" />
                        تم اعتمادها في سجل وجباتك اليوم!
                      </>
                    ) : (
                      <>
                        <Flame className="h-4 w-4" />
                        اعتمد هذه الوجبة في سجل طعامي اليوم
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Section B: Allowed Foods vs Forbidden Red Lines Matrix */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Allowed Column */}
        <div className="space-y-4 rounded-2xl border border-emerald-500/30 bg-slate-900/90 p-6 lg:col-span-7">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-emerald-400">
            <CheckCircle2 className="h-5 w-5" />
            قائمة المسموحات الكاملة (وقود الحرق النظيف وبناء العضلات)
          </h3>

          <div className="space-y-4">
            <div>
              <h4 className="mb-2 text-sm font-bold text-white">
                1. البروتينات الأساسية (تعلية البروتين للشبع وحماية العضلات):
              </h4>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FOOD_RULES.allowedProteins.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                  >
                    <div className="text-xs font-bold text-emerald-300">
                      ✓ {item.name}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-bold text-white">
                2. الخضروات وطبيخ حلة البيت المسموح (تؤكل بالمعلقة):
              </h4>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FOOD_RULES.allowedVegetables.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                  >
                    <div className="text-xs font-bold text-emerald-300">
                      ✓ {item.name}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-sm font-bold text-white">
                3. الدهون الصحية المحسوبة والمشروبات الحارقة:
              </h4>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {FOOD_RULES.allowedFatsAndDrinks.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800 bg-slate-950/80 p-3"
                  >
                    <div className="text-xs font-bold text-amber-300">
                      ✓ {item.name}
                    </div>
                    <div className="mt-1 text-[11px] text-slate-400">
                      {item.detail}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Forbidden Red Lines Column */}
        <div className="space-y-4 rounded-2xl border border-rose-500/30 bg-slate-900/90 p-6 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-extrabold text-rose-400">
              <XCircle className="h-5 w-5" />
              الممنوعات تماماً (الخطوط الحمراء)
            </h3>
            <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-bold text-rose-300">
              التزام عسكري 100%
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-300">
            بدون أيام فري وبدون «لقمة صغيرة مش هتضر» — أي عنصر من دول بيرفع هرمون الإنسولين وبيوقف حرق الدهون لمدة 48 ساعة!
          </p>

          <div className="space-y-2.5">
            {FOOD_RULES.forbiddenRedLines.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-rose-500/20 bg-rose-950/20 p-3.5"
              >
                <div className="flex items-center gap-1.5 text-xs font-bold text-rose-300">
                  <ShieldAlert className="h-4 w-4 shrink-0 text-rose-400" />
                  {item.name}
                </div>
                <p className="mt-1 text-[11px] leading-relaxed text-slate-300">
                  {item.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
