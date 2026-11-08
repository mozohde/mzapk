/**
 * طبقة بيانات محلية بالكامل (بدون سيرفر وبدون إنترنت).
 * بتعمل نفس وظيفة /api/tracker الأصلي لكن بتحفظ كل حاجة في تخزين الجهاز.
 * كل الأكواد في الواجهة بتفضل زي ما هي لأن fetch("/api/tracker") بيتحول هنا.
 */
import { INITIAL_RECIPES, INITIAL_SHOPPING_ITEMS } from "@/lib/plan-data";

const STORE_KEY = "keto78.store.v1";
const BACKUP_KEY = "keto78.store.v1.backup";

/* eslint-disable @typescript-eslint/no-explicit-any */
type Row = Record<string, any>;

interface Store {
  seq: Record<string, number>;
  weights: Row[];
  dailyLogs: Row[];
  workouts: Row[];
  shopping: Row[];
  recipes: Row[];
  seeded: boolean;
}

function todayStr(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function shiftDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function emptyStore(): Store {
  return {
    seq: { weights: 0, dailyLogs: 0, workouts: 0, shopping: 0, recipes: 0 },
    weights: [],
    dailyLogs: [],
    workouts: [],
    shopping: [],
    recipes: [],
    seeded: false,
  };
}

let memory: Store | null = null;

function readRaw(key: string): Store | null {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Store;
    if (parsed && Array.isArray(parsed.weights) && parsed.seq) return parsed;
  } catch {
    /* ignore */
  }
  return null;
}

function load(): Store {
  if (memory) return memory;
  // نحاول الأول النسخة الأساسية، ولو تالفة نرجع للنسخة الاحتياطية الآلية
  memory = readRaw(STORE_KEY) ?? readRaw(BACKUP_KEY) ?? emptyStore();
  return memory;
}

function save(): void {
  if (!memory) return;
  try {
    const json = JSON.stringify(memory);
    const prev = window.localStorage.getItem(STORE_KEY);
    if (prev) window.localStorage.setItem(BACKUP_KEY, prev);
    window.localStorage.setItem(STORE_KEY, json);
  } catch (e) {
    console.error("تعذر حفظ البيانات:", e);
  }
}

function nextId(store: Store, table: string): number {
  store.seq[table] = (store.seq[table] ?? 0) + 1;
  return store.seq[table];
}

function ensureSeedData(store: Store): void {
  if (!store.seeded) {
    const wDefs = [
      {
        weight: 96.0,
        waistCm: 104,
        loggedAt: shiftDate(7),
        note: "نقطة البداية الرسمية — التزام عسكري بالكيتو الاقتصادي والصيام المتقطع",
      },
      {
        weight: 94.2,
        waistCm: 102,
        loggedAt: shiftDate(4),
        note: "نزول أول 1.8 كجم مية محبوسة مع منع العيش والرز والسكر",
      },
      {
        weight: 92.8,
        waistCm: 100.5,
        loggedAt: todayStr(),
        note: "استمرار الصيام في المدرسة + سلطة الكرنب وجري الفواصل العصر",
      },
    ];
    for (const w of wDefs) {
      store.weights.push({ id: nextId(store, "weights"), ...w, createdAt: new Date().toISOString() });
    }

    store.workouts.push(
      {
        id: nextId(store, "workouts"),
        date: shiftDate(2),
        workoutType: "full_test",
        runMinutes: 8,
        runDistanceMeters: 1000,
        pushupsMax: 8,
        situpsMax: 18,
        pullupsMax: 1,
        squatsTotal: 60,
        burpeesTotal: 25,
        circuitsCompleted: 3,
        notes: "قياس المستوى المبدئي — جري 8 دقائق متواصل وضغط 8 عدات",
        createdAt: new Date().toISOString(),
      },
      {
        id: nextId(store, "workouts"),
        date: todayStr(),
        workoutType: "circuit",
        runMinutes: 24,
        runDistanceMeters: 1200,
        pushupsMax: 12,
        situpsMax: 22,
        pullupsMax: 2,
        squatsTotal: 80,
        burpeesTotal: 40,
        circuitsCompleted: 4,
        notes: "تمرين فواصل الجري (4 جري / 2 مشي × 4) + 4 دوائر منزلية على السجادة",
        createdAt: new Date().toISOString(),
      }
    );

    for (const s of INITIAL_SHOPPING_ITEMS) {
      store.shopping.push({ id: nextId(store, "shopping"), ...s, checked: Boolean((s as Row).checked) });
    }

    for (const r of INITIAL_RECIPES) {
      store.recipes.push({
        id: nextId(store, "recipes"),
        title: r.title,
        mealSlot: r.mealSlot,
        prepTimeMinutes: r.prepTimeMinutes,
        costLevel: r.costLevel,
        proteinGrams: r.proteinGrams,
        carbsGrams: r.carbsGrams,
        fatGrams: r.fatGrams,
        calories: r.calories,
        ingredients: r.ingredients,
        instructions: r.instructions,
        coachTip: r.coachTip,
      });
    }
    store.seeded = true;
  }

  // سجل اليوم: لو مفيش سجل لليوم الحالي، نكوّن واحد جديد (نفس سلوك النسخة الأصلية)
  const today = todayStr();
  if (!store.dailyLogs.some((d) => d.date === today)) {
    const isFirstEver = store.dailyLogs.length === 0;
    store.dailyLogs.push({
      id: nextId(store, "dailyLogs"),
      date: today,
      fastingProtocol: "19:5",
      fastingHoursCompleted: 19,
      waterMl: isFirstEver ? 2000 : 0,
      fastingCompleted: isFirstEver,
      stoodInClass: isFirstEver,
      noCarbsOpened: isFirstEver,
      electrolyteDrink: isFirstEver,
      appleCiderVinegar: false,
      workoutCompleted: false,
      magnesiumAndSleep: false,
      meal1Summary: isFirstEver ? "ربع فرخة + كوسة بالمعلقة + طبق سلطة كرنب وخيار وجرجير كبير" : "",
      meal2Summary: isFirstEver ? "طبق جبنة قريش بالكمون والشطة + خيار وطماطماية" : "",
      notes: isFirstEver ? "الحمد لله يوم ممتاز في المدرسة بدون تعب ومع حركة مستمرة في الفصل" : "",
      updatedAt: new Date().toISOString(),
    });
  }
}

function handleGet(): Row {
  const store = load();
  ensureSeedData(store);
  save();
  const today = todayStr();
  return {
    weights: [...store.weights].sort(
      (a, b) => String(a.loggedAt).localeCompare(String(b.loggedAt)) || a.id - b.id
    ),
    todayLog: store.dailyLogs.find((d) => d.date === today) ?? null,
    workouts: [...store.workouts].sort(
      (a, b) => String(b.date).localeCompare(String(a.date)) || b.id - a.id
    ),
    shopping: [...store.shopping].sort((a, b) => a.id - b.id),
    recipes: [...store.recipes].sort((a, b) => a.id - b.id),
  };
}

function bad(error: string, status = 400): { status: number; body: Row } {
  return { status, body: { error } };
}
function ok(body: Row): { status: number; body: Row } {
  return { status: 200, body };
}

function handlePost(body: Row): { status: number; body: Row } {
  const store = load();
  ensureSeedData(store);
  const { action } = body;

  if (action === "add_weight") {
    const weightVal = parseFloat(body.weight);
    if (isNaN(weightVal) || weightVal < 40 || weightVal > 200) {
      return bad("الرجاء إدخال وزن صحيح بين 40 و 200 كجم");
    }
    const item = {
      id: nextId(store, "weights"),
      weight: weightVal,
      waistCm: body.waistCm ? parseFloat(body.waistCm) : null,
      loggedAt: body.loggedAt || todayStr(),
      note: body.note || "",
      createdAt: new Date().toISOString(),
    };
    store.weights.push(item);
    save();
    return ok({ success: true, item });
  }

  if (action === "delete_weight") {
    const id = Number(body.id);
    store.weights = store.weights.filter((w) => w.id !== id);
    save();
    return ok({ success: true });
  }

  if (action === "update_daily") {
    const date = body.date || todayStr();
    let existing = store.dailyLogs.find((d) => d.date === date);
    const boolField = (k: string, def: boolean) =>
      body[k] !== undefined ? Boolean(body[k]) : existing?.[k] ?? def;
    const strField = (k: string, def: string) =>
      body[k] !== undefined ? String(body[k]) : existing?.[k] ?? def;

    const payload = {
      fastingProtocol: body.fastingProtocol ?? existing?.fastingProtocol ?? "19:5",
      fastingHoursCompleted:
        body.fastingHoursCompleted !== undefined
          ? Number(body.fastingHoursCompleted)
          : existing?.fastingHoursCompleted ?? 19,
      waterMl:
        body.waterMl !== undefined ? Math.max(0, Number(body.waterMl)) : existing?.waterMl ?? 0,
      fastingCompleted: boolField("fastingCompleted", false),
      stoodInClass: boolField("stoodInClass", false),
      noCarbsOpened: boolField("noCarbsOpened", false),
      electrolyteDrink: boolField("electrolyteDrink", false),
      appleCiderVinegar: boolField("appleCiderVinegar", false),
      workoutCompleted: boolField("workoutCompleted", false),
      magnesiumAndSleep: boolField("magnesiumAndSleep", false),
      meal1Summary: strField("meal1Summary", ""),
      meal2Summary: strField("meal2Summary", ""),
      notes: strField("notes", ""),
      updatedAt: new Date().toISOString(),
    };

    if (!existing) {
      existing = { id: nextId(store, "dailyLogs"), date, ...payload };
      store.dailyLogs.push(existing);
    } else {
      Object.assign(existing, payload);
    }
    save();
    return ok({ success: true, todayLog: existing });
  }

  if (action === "add_workout") {
    const workout = {
      id: nextId(store, "workouts"),
      date: body.date || todayStr(),
      workoutType: body.workoutType || "circuit",
      runMinutes: Number(body.runMinutes || 0),
      runDistanceMeters: Number(body.runDistanceMeters || 0),
      pushupsMax: Number(body.pushupsMax || 0),
      situpsMax: Number(body.situpsMax || 0),
      pullupsMax: Number(body.pullupsMax || 0),
      squatsTotal: Number(body.squatsTotal || 0),
      burpeesTotal: Number(body.burpeesTotal || 0),
      circuitsCompleted: Number(body.circuitsCompleted || 4),
      notes: body.notes || "",
      createdAt: new Date().toISOString(),
    };
    store.workouts.push(workout);
    save();
    return ok({ success: true, workout });
  }

  if (action === "delete_workout") {
    const id = Number(body.id);
    store.workouts = store.workouts.filter((w) => w.id !== id);
    save();
    return ok({ success: true });
  }

  if (action === "toggle_shopping") {
    const id = Number(body.id);
    const item = store.shopping.find((s) => s.id === id);
    if (item) item.checked = Boolean(body.checked);
    save();
    return ok({ success: true, item });
  }

  if (action === "add_shopping") {
    const item = {
      id: nextId(store, "shopping"),
      name: String(body.name || "").trim(),
      category: body.category || "proteins",
      quantity: body.quantity || "1 وحدة",
      estimatedCostEgp: Number(body.estimatedCostEgp || 0),
      priority: body.priority || "essential",
      tip: body.tip || "",
      checked: false,
    };
    store.shopping.push(item);
    save();
    return ok({ success: true, item });
  }

  if (action === "delete_shopping") {
    const id = Number(body.id);
    store.shopping = store.shopping.filter((s) => s.id !== id);
    save();
    return ok({ success: true });
  }

  if (action === "reset_shopping") {
    store.shopping.forEach((s) => (s.checked = false));
    save();
    return ok({ success: true });
  }

  if (action === "add_recipe") {
    const ingredients: string[] = Array.isArray(body.ingredients)
      ? body.ingredients
      : String(body.ingredients || "")
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
    const recipe = {
      id: nextId(store, "recipes"),
      title: String(body.title || "").trim(),
      mealSlot: body.mealSlot || "meal1_2pm",
      prepTimeMinutes: Number(body.prepTimeMinutes || 15),
      costLevel: body.costLevel || "من حلة البيت",
      proteinGrams: Number(body.proteinGrams || 35),
      carbsGrams: Number(body.carbsGrams || 5),
      fatGrams: Number(body.fatGrams || 15),
      calories: Number(body.calories || 320),
      ingredients,
      instructions: String(body.instructions || ""),
      coachTip: String(body.coachTip || ""),
    };
    store.recipes.push(recipe);
    save();
    return ok({ success: true, recipe });
  }

  return bad("Unknown action");
}

/* ------------------------------------------------------------------ */
/* نسخ احتياطي واسترجاع (عشان البيانات متضيعش لو مسحت بيانات التطبيق) */
/* ------------------------------------------------------------------ */

export function exportBackupJson(): string {
  const store = load();
  ensureSeedData(store);
  return JSON.stringify(
    { app: "keto78", version: 1, exportedAt: new Date().toISOString(), data: store, diary: window.localStorage.getItem("keto78.diary.v1") },
    null,
    2
  );
}

export function importBackupJson(text: string): { ok: boolean; message: string } {
  try {
    const parsed = JSON.parse(text);
    const data = parsed?.data as Store | undefined;
    if (
      parsed?.app !== "keto78" ||
      !data ||
      !Array.isArray(data.weights) ||
      !Array.isArray(data.dailyLogs) ||
      !Array.isArray(data.workouts) ||
      !Array.isArray(data.shopping) ||
      !Array.isArray(data.recipes) ||
      !data.seq
    ) {
      return { ok: false, message: "الملف ده مش نسخة احتياطية صالحة للتطبيق" };
    }
    memory = { ...emptyStore(), ...data, seeded: true };
    save();
    if (parsed.diary) window.localStorage.setItem("keto78.diary.v1", parsed.diary);
    return { ok: true, message: "تم استرجاع النسخة الاحتياطية بنجاح" };
  } catch {
    return { ok: false, message: "تعذر قراءة الملف" };
  }
}

/* ------------------------------------------------------------------ */
/* اعتراض fetch("/api/tracker") وتحويله للتخزين المحلي                  */
/* ------------------------------------------------------------------ */

export function installLocalApi(): void {
  const realFetch = window.fetch.bind(window);

  window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
    const url =
      typeof input === "string" ? input : input instanceof URL ? input.href : (input as Request).url;

    if (!/\/api\/tracker(\?|$)/.test(url)) {
      return realFetch(input, init);
    }

    const method = (init?.method || (input instanceof Request ? input.method : "GET")).toUpperCase();
    let result: { status: number; body: Row };

    try {
      if (method === "GET") {
        result = { status: 200, body: handleGet() };
      } else {
        const raw = init?.body ?? (input instanceof Request ? await input.text() : "{}");
        const body = typeof raw === "string" ? JSON.parse(raw || "{}") : {};
        result = handlePost(body);
      }
    } catch (e) {
      console.error("خطأ في التخزين المحلي:", e);
      result = { status: 500, body: { error: "Failed to process action" } };
    }

    return new Response(JSON.stringify(result.body), {
      status: result.status,
      headers: { "Content-Type": "application/json" },
    });
  };

  // نطلب من النظام إن التخزين يبقى "دائم" عشان الأندرويد ميمسحوش لما المساحة تضيق
  try {
    void navigator.storage?.persist?.();
  } catch {
    /* ignore */
  }
}
