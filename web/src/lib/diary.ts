import { useEffect, useState } from "react";

export const DIARY_KEY = "keto78.diary.v1";
export type Food = { id: string; name: string; kcal: number; p: number; c: number; f: number; unit: string; g: number };
export type Entry = { id: number; date: string; meal: string; name: string; grams: number; kcal: number; p: number; c: number; f: number };
export type Goal = { kcal: number; p: number; c: number; f: number; water: number };
export type Diary = { goal: Goal; entries: Entry[]; custom: Food[]; water: Record<string, number>; seq: number };

export const MEALS = [
  { id: "b", label: "فطار" }, { id: "l", label: "غداء" }, { id: "d", label: "عشاء" }, { id: "s", label: "سناك" },
];

// الأكلات: [الاسم، سعرات، بروتين، كارب، دهون لكل 100 جرام، اسم الحصة، وزن الحصة بالجرام]
const RAW: [string, number, number, number, number, string, number][] = [
  ["بيض مسلوق", 155, 13, 1.1, 11, "بيضة", 50], ["بيض مقلي بزيت", 196, 14, 1, 15, "بيضة", 46],
  ["صدور فراخ مشوية", 165, 31, 0, 3.6, "صدر", 150], ["فرخة بالجلد مشوية", 215, 27, 0, 11, "ربع فرخة", 180],
  ["لحمة بقري مطبوخة", 250, 26, 0, 15, "حصة", 100], ["كبدة", 175, 27, 4, 5, "حصة", 100],
  ["تونة معلبة بالماء", 116, 26, 0, 1, "علبة", 140], ["سردين معلب", 208, 25, 0, 11, "علبة", 100],
  ["سمك مشوي", 150, 22, 0, 6, "حصة", 150], ["جبنة قريش", 98, 11, 3.4, 4.3, "طبق", 150],
  ["جبنة رومي", 370, 25, 1.5, 29, "شريحة", 30], ["جبنة فيتا", 264, 14, 4, 21, "قطعة", 30],
  ["زبادي سادة", 61, 3.5, 4.7, 3.3, "علبة", 170], ["لبن كامل الدسم", 61, 3.2, 4.8, 3.3, "كوب", 240],
  ["زبدة", 717, 0.9, 0.1, 81, "معلقة", 14], ["زيت زيتون", 884, 0, 0, 100, "معلقة", 13],
  ["سمنة", 900, 0, 0, 100, "معلقة", 13], ["طحينة", 595, 17, 21, 54, "معلقة", 15],
  ["لوز", 579, 21, 22, 50, "حفنة", 28], ["جوز", 654, 15, 14, 65, "حفنة", 28], ["فول سوداني", 567, 26, 16, 49, "حفنة", 28],
  ["أفوكادو", 160, 2, 9, 15, "حبة", 150], ["خيار", 15, 0.7, 3.6, 0.1, "حبة", 100], ["طماطم", 18, 0.9, 3.9, 0.2, "حبة", 120],
  ["جرجير", 25, 2.6, 3.7, 0.7, "طبق", 50], ["كرنب", 25, 1.3, 5.8, 0.1, "طبق", 90], ["كوسة مطبوخة", 17, 1.2, 3.1, 0.3, "طبق", 150],
  ["بامية مطبوخة", 33, 1.9, 7, 0.2, "طبق", 150], ["سبانخ", 23, 2.9, 3.6, 0.4, "طبق", 100], ["قرنبيط", 25, 1.9, 5, 0.3, "طبق", 100],
  ["باذنجان مشوي", 35, 0.8, 8.7, 0.2, "حبة", 150], ["فلفل أخضر", 20, 0.9, 4.6, 0.2, "حبة", 70], ["جزر", 41, 0.9, 10, 0.2, "حبة", 60],
  ["عيش بلدي", 270, 9, 55, 1.5, "رغيف", 90], ["رز أبيض مطبوخ", 130, 2.7, 28, 0.3, "طبق", 150], ["مكرونة مطبوخة", 158, 5.8, 31, 0.9, "طبق", 150],
  ["بطاطس مسلوقة", 87, 1.9, 20, 0.1, "حبة", 150], ["فول مدمس", 110, 7.6, 19, 0.5, "طبق", 150], ["عدس مطبوخ", 116, 9, 20, 0.4, "طبق", 150],
  ["شوفان", 389, 17, 66, 7, "نص كوب", 40], ["موز", 89, 1.1, 23, 0.3, "حبة", 120], ["تفاح", 52, 0.3, 14, 0.2, "حبة", 180],
  ["فراولة", 32, 0.7, 7.7, 0.3, "كوب", 150], ["برتقال", 47, 0.9, 12, 0.1, "حبة", 150], ["تمر", 282, 2.5, 75, 0.4, "حبة", 8],
  ["سكر", 387, 0, 100, 0, "معلقة", 4], ["عسل", 304, 0.3, 82, 0, "معلقة", 21],
  ["شوربة خضار", 30, 1, 6, 0.5, "طبق", 250], ["سلطة خضراء بزيت", 60, 1.5, 5, 4, "طبق", 200],
];
export const BASE_FOODS: Food[] = RAW.map(([name, kcal, p, c, f, unit, g], i) => ({ id: "f" + i, name, kcal, p, c, f, unit, g }));

const DEFAULT: Diary = { goal: { kcal: 1700, p: 130, c: 30, f: 110, water: 3000 }, entries: [], custom: [], water: {}, seq: 0 };

export function loadDiary(): Diary {
  try {
    const d = JSON.parse(localStorage.getItem(DIARY_KEY) || "null");
    if (d && d.goal && Array.isArray(d.entries)) return { ...DEFAULT, ...d };
  } catch { /* ignore */ }
  return { ...DEFAULT };
}
function persist(d: Diary) { try { localStorage.setItem(DIARY_KEY, JSON.stringify(d)); } catch { /* ignore */ } }

export function useDiary(): [Diary, (fn: (d: Diary) => Diary) => void] {
  const [d, setD] = useState<Diary>(loadDiary);
  useEffect(() => { persist(d); }, [d]);
  return [d, (fn) => setD((cur) => fn(cur))];
}

export const dateStr = (dt: Date) =>
  `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}`;
export const round = (n: number) => Math.round(n);
export const calc = (f: Food, grams: number) => ({ kcal: (f.kcal * grams) / 100, p: (f.p * grams) / 100, c: (f.c * grams) / 100, f: (f.f * grams) / 100 });
