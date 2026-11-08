import {
  pgTable,
  serial,
  text,
  integer,
  real,
  boolean,
  timestamp,
} from "drizzle-orm/pg-core";

export const weightLogs = pgTable("weight_logs", {
  id: serial("id").primaryKey(),
  weight: real("weight").notNull(),
  waistCm: real("waist_cm"),
  loggedAt: text("logged_at").notNull(),
  note: text("note").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const dailyLogs = pgTable("daily_logs", {
  id: serial("id").primaryKey(),
  date: text("date").notNull().unique(),
  fastingProtocol: text("fasting_protocol").default("19:5").notNull(),
  fastingHoursCompleted: real("fasting_hours_completed").default(19).notNull(),
  waterMl: integer("water_ml").default(0).notNull(),
  fastingCompleted: boolean("fasting_completed").default(false).notNull(),
  stoodInClass: boolean("stood_in_class").default(false).notNull(),
  noCarbsOpened: boolean("no_carbs_opened").default(false).notNull(),
  electrolyteDrink: boolean("electrolyte_drink").default(false).notNull(),
  appleCiderVinegar: boolean("apple_cider_vinegar").default(false).notNull(),
  workoutCompleted: boolean("workout_completed").default(false).notNull(),
  magnesiumAndSleep: boolean("magnesium_and_sleep").default(false).notNull(),
  meal1Summary: text("meal1_summary").default(""),
  meal2Summary: text("meal2_summary").default(""),
  notes: text("notes").default(""),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const workoutLogs = pgTable("workout_logs", {
  id: serial("id").primaryKey(),
  date: text("date").notNull(),
  workoutType: text("workout_type").default("circuit").notNull(),
  runMinutes: integer("run_minutes").default(0).notNull(),
  runDistanceMeters: integer("run_distance_meters").default(0).notNull(),
  pushupsMax: integer("pushups_max").default(0).notNull(),
  situpsMax: integer("situps_max").default(0).notNull(),
  pullupsMax: integer("pullups_max").default(0).notNull(),
  squatsTotal: integer("squats_total").default(0).notNull(),
  burpeesTotal: integer("burpees_total").default(0).notNull(),
  circuitsCompleted: integer("circuits_completed").default(4).notNull(),
  notes: text("notes").default(""),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const shoppingItems = pgTable("shopping_items", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  category: text("category").notNull(), // 'proteins' | 'vegetables' | 'fats_spices' | 'pharmacy_gear'
  quantity: text("quantity").notNull(),
  estimatedCostEgp: integer("estimated_cost_egp").default(0).notNull(),
  priority: text("priority").default("essential").notNull(), // 'essential' | 'recommended' | 'one_time'
  tip: text("tip").default(""),
  checked: boolean("checked").default(false).notNull(),
});

export const customRecipes = pgTable("custom_recipes", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  mealSlot: text("meal_slot").notNull(), // 'meal1_2pm' | 'meal2_7pm' | 'emergency_snack' | 'pre_exam_carb'
  prepTimeMinutes: integer("prep_time_minutes").default(15).notNull(),
  costLevel: text("cost_level").default("من حلة البيت").notNull(),
  proteinGrams: integer("protein_grams").default(35).notNull(),
  carbsGrams: integer("carbs_grams").default(5).notNull(),
  fatGrams: integer("fat_grams").default(18).notNull(),
  calories: integer("calories").default(350).notNull(),
  ingredients: text("ingredients").notNull(), // JSON array string
  instructions: text("instructions").notNull(),
  coachTip: text("coach_tip").default(""),
});
