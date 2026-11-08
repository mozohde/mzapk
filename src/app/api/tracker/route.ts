import { NextRequest, NextResponse } from "next/server";
import { db } from "@/db";
import {
  weightLogs,
  dailyLogs,
  workoutLogs,
  shoppingItems,
  customRecipes,
} from "@/db/schema";
import { desc, eq, asc } from "drizzle-orm";
import { INITIAL_RECIPES, INITIAL_SHOPPING_ITEMS } from "@/lib/plan-data";

function getTodayDateStr(): string {
  const now = new Date();
  return now.toISOString().split("T")[0];
}

async function ensureSeedData() {
  const existingWeights = await db.select().from(weightLogs).limit(1);
  if (existingWeights.length === 0) {
    const today = new Date();
    const d1 = new Date(today);
    d1.setDate(today.getDate() - 7);
    const d2 = new Date(today);
    d2.setDate(today.getDate() - 4);

    await db.insert(weightLogs).values([
      {
        weight: 96.0,
        waistCm: 104,
        loggedAt: d1.toISOString().split("T")[0],
        note: "نقطة البداية الرسمية — التزام عسكري بالكيتو الاقتصادي والصيام المتقطع",
      },
      {
        weight: 94.2,
        waistCm: 102,
        loggedAt: d2.toISOString().split("T")[0],
        note: "نزول أول 1.8 كجم مية محبوسة مع منع العيش والرز والسكر",
      },
      {
        weight: 92.8,
        waistCm: 100.5,
        loggedAt: getTodayDateStr(),
        note: "استمرار الصيام في المدرسة + سلطة الكرنب وجري الفواصل العصر",
      },
    ]);
  }

  const todayStr = getTodayDateStr();
  const existingDaily = await db
    .select()
    .from(dailyLogs)
    .where(eq(dailyLogs.date, todayStr))
    .limit(1);

  if (existingDaily.length === 0) {
    await db.insert(dailyLogs).values({
      date: todayStr,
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
      meal1Summary: "ربع فرخة + كوسة بالمعلقة + طبق سلطة كرنب وخيار وجرجير كبير",
      meal2Summary: "طبق جبنة قريش بالكمون والشطة + خيار وطماطماية",
      notes: "الحمد لله يوم ممتاز في المدرسة بدون تعب ومع حركة مستمرة في الفصل",
    });
  }

  const existingWorkouts = await db.select().from(workoutLogs).limit(1);
  if (existingWorkouts.length === 0) {
    const dPrev = new Date();
    dPrev.setDate(dPrev.getDate() - 2);
    await db.insert(workoutLogs).values([
      {
        date: dPrev.toISOString().split("T")[0],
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
      },
      {
        date: todayStr,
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
      },
    ]);
  }

  const existingShopping = await db.select().from(shoppingItems).limit(1);
  if (existingShopping.length === 0) {
    await db.insert(shoppingItems).values(INITIAL_SHOPPING_ITEMS);
  }

  const existingRecipes = await db.select().from(customRecipes).limit(1);
  if (existingRecipes.length === 0) {
    await db.insert(customRecipes).values(
      INITIAL_RECIPES.map((r) => ({
        title: r.title,
        mealSlot: r.mealSlot,
        prepTimeMinutes: r.prepTimeMinutes,
        costLevel: r.costLevel,
        proteinGrams: r.proteinGrams,
        carbsGrams: r.carbsGrams,
        fatGrams: r.fatGrams,
        calories: r.calories,
        ingredients: JSON.stringify(r.ingredients),
        instructions: r.instructions,
        coachTip: r.coachTip,
      }))
    );
  }
}

export async function GET() {
  try {
    await ensureSeedData();
    const todayStr = getTodayDateStr();

    const [weights, todayLogRows, workouts, shopping, recipes] =
      await Promise.all([
        db
          .select()
          .from(weightLogs)
          .orderBy(asc(weightLogs.loggedAt), asc(weightLogs.id)),
        db
          .select()
          .from(dailyLogs)
          .where(eq(dailyLogs.date, todayStr))
          .limit(1),
        db
          .select()
          .from(workoutLogs)
          .orderBy(desc(workoutLogs.date), desc(workoutLogs.id)),
        db.select().from(shoppingItems).orderBy(asc(shoppingItems.id)),
        db.select().from(customRecipes).orderBy(asc(customRecipes.id)),
      ]);

    return NextResponse.json({
      weights,
      todayLog: todayLogRows[0] || null,
      workouts,
      shopping,
      recipes: recipes.map((r) => ({
        ...r,
        ingredients: (() => {
          try {
            return JSON.parse(r.ingredients) as string[];
          } catch {
            return r.ingredients.split("\n").filter(Boolean);
          }
        })(),
      })),
    });
  } catch (error) {
    console.error("GET /api/tracker error:", error);
    return NextResponse.json(
      { error: "Failed to load tracker data" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action } = body;

    if (action === "add_weight") {
      const weightVal = parseFloat(body.weight);
      if (isNaN(weightVal) || weightVal < 40 || weightVal > 200) {
        return NextResponse.json(
          { error: "الرجاء إدخال وزن صحيح بين 40 و 200 كجم" },
          { status: 400 }
        );
      }
      const waistVal = body.waistCm ? parseFloat(body.waistCm) : null;
      const loggedAt = body.loggedAt || getTodayDateStr();
      const note = body.note || "";

      const [inserted] = await db
        .insert(weightLogs)
        .values({
          weight: weightVal,
          waistCm: waistVal,
          loggedAt,
          note,
        })
        .returning();

      return NextResponse.json({ success: true, item: inserted });
    }

    if (action === "delete_weight") {
      const id = Number(body.id);
      await db.delete(weightLogs).where(eq(weightLogs.id, id));
      return NextResponse.json({ success: true });
    }

    if (action === "update_daily") {
      const todayStr = body.date || getTodayDateStr();
      const existing = await db
        .select()
        .from(dailyLogs)
        .where(eq(dailyLogs.date, todayStr))
        .limit(1);

      const payload = {
        fastingProtocol: body.fastingProtocol ?? existing[0]?.fastingProtocol ?? "19:5",
        fastingHoursCompleted:
          body.fastingHoursCompleted !== undefined
            ? Number(body.fastingHoursCompleted)
            : existing[0]?.fastingHoursCompleted ?? 19,
        waterMl:
          body.waterMl !== undefined
            ? Math.max(0, Number(body.waterMl))
            : existing[0]?.waterMl ?? 0,
        fastingCompleted:
          body.fastingCompleted !== undefined
            ? Boolean(body.fastingCompleted)
            : existing[0]?.fastingCompleted ?? false,
        stoodInClass:
          body.stoodInClass !== undefined
            ? Boolean(body.stoodInClass)
            : existing[0]?.stoodInClass ?? false,
        noCarbsOpened:
          body.noCarbsOpened !== undefined
            ? Boolean(body.noCarbsOpened)
            : existing[0]?.noCarbsOpened ?? false,
        electrolyteDrink:
          body.electrolyteDrink !== undefined
            ? Boolean(body.electrolyteDrink)
            : existing[0]?.electrolyteDrink ?? false,
        appleCiderVinegar:
          body.appleCiderVinegar !== undefined
            ? Boolean(body.appleCiderVinegar)
            : existing[0]?.appleCiderVinegar ?? false,
        workoutCompleted:
          body.workoutCompleted !== undefined
            ? Boolean(body.workoutCompleted)
            : existing[0]?.workoutCompleted ?? false,
        magnesiumAndSleep:
          body.magnesiumAndSleep !== undefined
            ? Boolean(body.magnesiumAndSleep)
            : existing[0]?.magnesiumAndSleep ?? false,
        meal1Summary:
          body.meal1Summary !== undefined
            ? String(body.meal1Summary)
            : existing[0]?.meal1Summary ?? "",
        meal2Summary:
          body.meal2Summary !== undefined
            ? String(body.meal2Summary)
            : existing[0]?.meal2Summary ?? "",
        notes:
          body.notes !== undefined
            ? String(body.notes)
            : existing[0]?.notes ?? "",
        updatedAt: new Date(),
      };

      if (existing.length === 0) {
        const [created] = await db
          .insert(dailyLogs)
          .values({ date: todayStr, ...payload })
          .returning();
        return NextResponse.json({ success: true, todayLog: created });
      } else {
        const [updated] = await db
          .update(dailyLogs)
          .set(payload)
          .where(eq(dailyLogs.id, existing[0].id))
          .returning();
        return NextResponse.json({ success: true, todayLog: updated });
      }
    }

    if (action === "add_workout") {
      const [inserted] = await db
        .insert(workoutLogs)
        .values({
          date: body.date || getTodayDateStr(),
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
        })
        .returning();

      return NextResponse.json({ success: true, workout: inserted });
    }

    if (action === "delete_workout") {
      const id = Number(body.id);
      await db.delete(workoutLogs).where(eq(workoutLogs.id, id));
      return NextResponse.json({ success: true });
    }

    if (action === "toggle_shopping") {
      const id = Number(body.id);
      const checked = Boolean(body.checked);
      const [updated] = await db
        .update(shoppingItems)
        .set({ checked })
        .where(eq(shoppingItems.id, id))
        .returning();
      return NextResponse.json({ success: true, item: updated });
    }

    if (action === "add_shopping") {
      const [inserted] = await db
        .insert(shoppingItems)
        .values({
          name: String(body.name || "").trim(),
          category: body.category || "proteins",
          quantity: body.quantity || "1 وحدة",
          estimatedCostEgp: Number(body.estimatedCostEgp || 0),
          priority: body.priority || "essential",
          tip: body.tip || "",
          checked: false,
        })
        .returning();
      return NextResponse.json({ success: true, item: inserted });
    }

    if (action === "delete_shopping") {
      const id = Number(body.id);
      await db.delete(shoppingItems).where(eq(shoppingItems.id, id));
      return NextResponse.json({ success: true });
    }

    if (action === "reset_shopping") {
      await db.update(shoppingItems).set({ checked: false });
      return NextResponse.json({ success: true });
    }

    if (action === "add_recipe") {
      const ingredientsArr = Array.isArray(body.ingredients)
        ? body.ingredients
        : String(body.ingredients || "")
            .split("\n")
            .map((s) => s.trim())
            .filter(Boolean);

      const [inserted] = await db
        .insert(customRecipes)
        .values({
          title: String(body.title || "").trim(),
          mealSlot: body.mealSlot || "meal1_2pm",
          prepTimeMinutes: Number(body.prepTimeMinutes || 15),
          costLevel: body.costLevel || "من حلة البيت",
          proteinGrams: Number(body.proteinGrams || 35),
          carbsGrams: Number(body.carbsGrams || 5),
          fatGrams: Number(body.fatGrams || 15),
          calories: Number(body.calories || 320),
          ingredients: JSON.stringify(ingredientsArr),
          instructions: String(body.instructions || ""),
          coachTip: String(body.coachTip || ""),
        })
        .returning();

      return NextResponse.json({
        success: true,
        recipe: {
          ...inserted,
          ingredients: ingredientsArr,
        },
      });
    }

    return NextResponse.json({ error: "Unknown action" }, { status: 400 });
  } catch (error) {
    console.error("POST /api/tracker error:", error);
    return NextResponse.json(
      { error: "Failed to process action" },
      { status: 500 }
    );
  }
}
