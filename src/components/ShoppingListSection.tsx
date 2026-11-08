"use client";

import React, { useState } from "react";
import {
  ShoppingCart,
  CheckSquare,
  Square,
  Plus,
  Trash2,
  RotateCcw,
  Sparkles,
  Wallet,
  PackageCheck,
} from "lucide-react";

export interface ShoppingItemData {
  id: number;
  name: string;
  category: string;
  quantity: string;
  estimatedCostEgp: number;
  priority: string;
  tip: string;
  checked: boolean;
}

interface ShoppingListSectionProps {
  items: ShoppingItemData[];
  onItemToggled: (item: ShoppingItemData) => void;
  onItemAdded: (item: ShoppingItemData) => void;
  onItemDeleted: (id: number) => void;
  onAllReset: () => void;
}

export default function ShoppingListSection({
  items,
  onItemToggled,
  onItemAdded,
  onItemDeleted,
  onAllReset,
}: ShoppingListSectionProps) {
  const [selectedCat, setSelectedCat] = useState<string>("all");
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState("proteins");
  const [newQty, setNewQty] = useState("");
  const [newCost, setNewCost] = useState("");
  const [newTip, setNewTip] = useState("");
  const [adding, setAdding] = useState(false);

  const categories: Record<string, { title: string; badgeColor: string }> = {
    proteins: {
      title: "بروتينات اقتصادية أساسية",
      badgeColor: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    vegetables: {
      title: "خضروات الشبع والطبيخ المسموح",
      badgeColor: "bg-sky-500/15 text-sky-400 border-sky-500/30",
    },
    fats_spices: {
      title: "إضافات تسريع الحرق والدهون الصحية",
      badgeColor: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    pharmacy_gear: {
      title: "الصيدلية ومعدات التمرين المنزلي",
      badgeColor: "bg-purple-500/15 text-purple-300 border-purple-500/30",
    },
  };

  const filteredItems =
    selectedCat === "all"
      ? items
      : items.filter((item) => item.category === selectedCat);

  const checkedCount = items.filter((i) => i.checked).length;
  const weeklyRecurringCost = items
    .filter((i) => i.priority !== "one_time")
    .reduce((acc, cur) => acc + (cur.estimatedCostEgp || 0), 0);

  const handleToggle = async (item: ShoppingItemData) => {
    const nextChecked = !item.checked;
    onItemToggled({ ...item, checked: nextChecked });
    await fetch("/api/tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_shopping",
        id: item.id,
        checked: nextChecked,
      }),
    });
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setAdding(true);
    try {
      const res = await fetch("/api/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_shopping",
          name: newName,
          category: newCategory,
          quantity: newQty || "كمية الأسبوع",
          estimatedCostEgp: Number(newCost || 0),
          priority: "essential",
          tip: newTip || "مكون كيتو اقتصادي مسموح",
        }),
      });
      const data = await res.json();
      if (data.item) {
        onItemAdded(data.item);
        setNewName("");
        setNewQty("");
        setNewCost("");
        setNewTip("");
      }
    } finally {
      setAdding(false);
    }
  };

  const handleResetAll = async () => {
    onAllReset();
    await fetch("/api/tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "reset_shopping" }),
    });
  };

  return (
    <div className="space-y-8">
      {/* Top Economic Philosophy Banner */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-l from-slate-900 via-slate-900 to-emerald-950/60 p-6 shadow-xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
              <Wallet className="h-4 w-4" />
              ميزانية ذكية واقتصادية 100% — بدون منتجات كيتو غالية
            </span>
            <h2 className="text-2xl font-extrabold text-white md:text-3xl">
              قائمة المشتريات الأسبوعية للكيتو البيتي الاقتصادي
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              ميزانيتك مش عائق أبداً! الصيام المتقطع من 6 الصبح لـ 2 الضهر{" "}
              <strong className="text-emerald-400">
                هيوفرلك مصاريف فطار وسناكس برة البيت في المدرسة
              </strong>
              ، والغداء هيكون من نفس حلة البيت بالمعلقة بدون عيش أو رز، والعشاء يعتمد على أرخص وأقوى بروتينات في مصر (الجبنة القريش، البيض، الكبد والقوانص، والكرنب).
            </p>
          </div>

          <div className="flex items-center gap-4 rounded-2xl border border-slate-700/80 bg-slate-950/85 px-5 py-4">
            <div>
              <div className="text-xs text-slate-400">تم شراء وتجهيز</div>
              <div className="font-mono text-2xl font-black text-emerald-400">
                {checkedCount} / {items.length}
              </div>
              <div className="mt-0.5 text-[11px] text-amber-400">
                متوسط تكلفة الأسبوع: ~{weeklyRecurringCost} ج.م
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetAll}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
              title="بدء أسبوع تسوق جديد"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              تصفير للأسبوع الجديد
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Buttons */}
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setSelectedCat("all")}
          className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
            selectedCat === "all"
              ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
              : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
          }`}
        >
          كل المشتريات ({items.length})
        </button>
        {Object.entries(categories).map(([key, meta]) => (
          <button
            key={key}
            type="button"
            onClick={() => setSelectedCat(key)}
            className={`rounded-xl border px-4 py-2 text-xs font-bold transition ${
              selectedCat === key
                ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                : "border-slate-800 bg-slate-900 text-slate-400 hover:text-white"
            }`}
          >
            {meta.title} ({items.filter((i) => i.category === key).length})
          </button>
        ))}
      </div>

      {/* Main Content Grid: Checklist + Add New Item Form */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Shopping Items List */}
        <div className="space-y-3 lg:col-span-8">
          {filteredItems.map((item) => {
            const catMeta = categories[item.category] || categories.proteins;
            return (
              <div
                key={item.id}
                className={`flex items-start justify-between gap-3 rounded-2xl border p-4 transition ${
                  item.checked
                    ? "border-emerald-500/40 bg-emerald-950/15"
                    : "border-slate-800 bg-slate-900/90 hover:border-slate-700"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggle(item)}
                  className="flex flex-1 items-start gap-3 text-right"
                >
                  <div className="mt-0.5 text-emerald-400">
                    {item.checked ? (
                      <CheckSquare className="h-5 w-5" />
                    ) : (
                      <Square className="h-5 w-5 text-slate-500" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-sm font-extrabold ${
                          item.checked
                            ? "line-through text-slate-400"
                            : "text-white"
                        }`}
                      >
                        {item.name}
                      </span>
                      <span
                        className={`rounded-md border px-2 py-0.5 text-[10px] font-bold ${catMeta.badgeColor}`}
                      >
                        {catMeta.title}
                      </span>
                      {item.priority === "one_time" && (
                        <span className="rounded-md bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-300">
                          يُشترى مرة واحدة فقط
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
                      <span>
                        الكمية:{" "}
                        <strong className="text-emerald-300">
                          {item.quantity}
                        </strong>
                      </span>
                      {item.estimatedCostEgp > 0 && (
                        <span className="font-mono text-amber-400">
                          ~{item.estimatedCostEgp} ج.م
                        </span>
                      )}
                    </div>
                    {item.tip && (
                      <p className="text-xs text-slate-400">💡 {item.tip}</p>
                    )}
                  </div>
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    onItemDeleted(item.id);
                    await fetch("/api/tracker", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({
                        action: "delete_shopping",
                        id: item.id,
                      }),
                    });
                  }}
                  className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400"
                  title="حذف من القائمة"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>

        {/* Add Shopping Item Sidebar */}
        <div className="space-y-4 lg:col-span-4">
          <form
            onSubmit={handleAdd}
            className="space-y-3.5 rounded-2xl border border-slate-800 bg-slate-900/90 p-6"
          >
            <h3 className="flex items-center gap-2 text-lg font-bold text-white">
              <Plus className="h-5 w-5 text-emerald-400" />
              إضافة صنف جديد لقائمة الأسبوع
            </h3>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                اسم الصنف *
              </label>
              <input
                type="text"
                required
                placeholder="مثال: سردين بلدي طازج / زبدة فلاحي"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                القسم
              </label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              >
                <option value="proteins">بروتينات اقتصادية أساسية</option>
                <option value="vegetables">خضروات الشبع والطبيخ المسموح</option>
                <option value="fats_spices">إضافات الحرق والدهون الصحية</option>
                <option value="pharmacy_gear">الصيدلية ومعدات التمرين</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  الكمية المطلوبة
                </label>
                <input
                  type="text"
                  placeholder="1 كيلو / 2 علبة"
                  value={newQty}
                  onChange={(e) => setNewQty(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs text-slate-300">
                  السعر التقديري (ج.م)
                </label>
                <input
                  type="number"
                  placeholder="80"
                  value={newCost}
                  onChange={(e) => setNewCost(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs text-slate-300">
                ملاحظة أو طريقة استخدامه في الريجيم
              </label>
              <input
                type="text"
                placeholder="مثال: للعشاء الاقتصادي مع الخيار والجرجير"
                value={newTip}
                onChange={(e) => setNewTip(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              type="submit"
              disabled={adding}
              className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-emerald-400"
            >
              {adding ? "جاري الإضافة..." : "إضافة لقائمة المشتريات"}
            </button>
          </form>

          {/* Smart Budget Tips Card */}
          <div className="space-y-2.5 rounded-2xl border border-amber-500/30 bg-amber-950/15 p-5 text-xs">
            <div className="flex items-center gap-2 font-bold text-amber-400">
              <PackageCheck className="h-4 w-4" />
              3 بدائل ذكية توفر الميزانية:
            </div>
            <p className="leading-relaxed text-slate-300">
              1. <strong>الكرنب البلدي والجرجير:</strong> أرخص خضار في السوق ويملى معدتك ألياف عشان متجوعش بعد الغداء من غير عيش ورز.
            </p>
            <p className="leading-relaxed text-slate-300">
              2. <strong>الجبنة القريش والكبد والقوانص:</strong> أرخص مصادر بروتين نقي في مصر وتغنيك عن اللحوم الغالية في العشاء.
            </p>
            <p className="leading-relaxed text-slate-300">
              3. <strong>عقلة الجنينة أو الملعب الخماسي:</strong> لو مش حابب تشتري عقلة باب منزلية، اتدرب على عارضة مرمى الملعب أو عقلة الحديقة مجاناً مرتين أسبوعياً وأنت بتجري!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
