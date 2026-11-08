"use client";

import React, { useState } from "react";
import { TEACHER_DAILY_TIMELINE } from "@/lib/plan-data";
import { DailyLogData } from "./WeightAndDailySection";
import {
  Clock,
  Sun,
  Utensils,
  Zap,
  Flame,
  Moon,
  Shield,
  Sparkles,
  AlertTriangle,
  Coffee,
  BatteryCharging,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";

interface CommandDashboardSectionProps {
  todayLog: DailyLogData;
  onDailyUpdated: (updated: DailyLogData) => void;
  onNavigateTab: (tab: string) => void;
}

export default function CommandDashboardSection({
  todayLog,
  onDailyUpdated,
  onNavigateTab,
}: CommandDashboardSectionProps) {
  const [preExamMode, setPreExamMode] = useState(false);
  const activeProtocol = todayLog.fastingProtocol || "19:5";

  const protocols: Record<
    string,
    {
      name: string;
      phase: string;
      fastHours: number;
      eatHours: number;
      windowText: string;
      desc: string;
    }
  > = {
    "16:8": {
      name: "نظام 16:8 (البداية التدريجية)",
      phase: "أول أسبوعين فقط",
      fastHours: 16,
      eatHours: 8,
      windowText: "الأكل من 12:00 ظهراً حتى 8:00 مساءً",
      desc: "ممتاز لأول أسبوعين لتعويد الجسم على الصيام المتقطع ونزول أول 4 إلى 6 كيلو مية محبوسة ودهون.",
    },
    "18:6": {
      name: "نظام 18:6 (الحرق المكثف)",
      phase: "من الأسبوع الثالث لآخر شهر 1",
      fastHours: 18,
      eatHours: 6,
      windowText: "الأكل من 1:30 ظهراً حتى 7:30 مساءً (وجبتين فقط)",
      desc: "وجبتين فقط في اليوم ومفيش أي سناكس بينهم لإجبار الجسم على التغذي على دهون البطن والأرداف.",
    },
    "19:5": {
      name: "نظام 19:5 (جدول المدرس المثالي)",
      phase: "متفصل على مواعيد المدرسة (6 ص - 1:30 م)",
      fastHours: 19,
      eatHours: 5,
      windowText: "الوجبة الأولى 2:00 ظهراً • الوجبة الأخيرة 7:00 مساءً",
      desc: "ماكينة حرق دهون! تروح المدرسة صايم وتتحرك في الحصص، وترجع تتغدى 2 ظهراً وتتعشى 7 مساءً وتقفل الأكل.",
    },
  };

  const currentProto = protocols[activeProtocol] || protocols["19:5"];

  const handleSelectProtocol = async (protoKey: string) => {
    const fastH = protocols[protoKey]?.fastHours || 19;
    const optimistic = {
      ...todayLog,
      fastingProtocol: protoKey,
      fastingHoursCompleted: fastH,
    };
    onDailyUpdated(optimistic);

    const res = await fetch("/api/tracker", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "update_daily",
        date: todayLog.date,
        fastingProtocol: protoKey,
        fastingHoursCompleted: fastH,
      }),
    });
    const data = await res.json();
    if (data.todayLog) {
      onDailyUpdated(data.todayLog);
    }
  };

  const renderTimelineIcon = (iconName: string) => {
    switch (iconName) {
      case "sun":
        return <Sun className="h-5 w-5 text-amber-400" />;
      case "utensils":
        return <Utensils className="h-5 w-5 text-emerald-400" />;
      case "zap":
        return <Zap className="h-5 w-5 text-sky-400" />;
      case "flame":
        return <Flame className="h-5 w-5 text-rose-400" />;
      case "moon":
        return <Moon className="h-5 w-5 text-indigo-400" />;
      default:
        return <Shield className="h-5 w-5 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-8">
      {/* Part 1: Interactive Intermittent Fasting Ring & Protocol Control */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left/Right: Protocol Switcher & Fasting Rules */}
        <div className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-400">
                <Clock className="h-3.5 w-3.5" />
                محرك الصيام المتقطع الأساسي
              </span>
              <h3 className="mt-1.5 text-xl font-extrabold text-white">
                نظام الصيام المتقطع ومواعيد نافذة الأكل
              </h3>
            </div>
          </div>

          {/* 3 Protocol Cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {Object.entries(protocols).map(([key, p]) => {
              const isSelected = activeProtocol === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleSelectProtocol(key)}
                  className={`flex flex-col items-start rounded-xl border p-3.5 text-right transition ${
                    isSelected
                      ? "border-emerald-500 bg-emerald-500/15 shadow-md"
                      : "border-slate-800 bg-slate-950/70 hover:border-slate-700"
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="font-mono text-lg font-black text-emerald-400">
                      {key}
                    </span>
                    {isSelected && (
                      <span className="rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-slate-950">
                        مفعل
                      </span>
                    )}
                  </div>
                  <div className="mt-1 text-xs font-bold text-white">
                    {p.phase}
                  </div>
                  <div className="mt-1 text-[11px] text-slate-400">
                    {p.fastHours} س صيام / {p.eatHours} س أكل
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Protocol Details */}
          <div className="rounded-xl border border-emerald-500/30 bg-slate-950/90 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-extrabold text-emerald-400">
                {currentProto.name}
              </span>
              <span className="rounded-lg bg-slate-900 px-3 py-1 font-mono text-xs font-bold text-amber-400">
                {currentProto.windowText}
              </span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-300">
              {currentProto.desc}
            </p>
          </div>

          {/* Allowed Drinks During Fasting */}
          <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold text-sky-400">
              <Coffee className="h-4 w-4" />
              المشروبات المسموحة في وقت الصيام (من 7 مساءً حتى 2 ظهر اليوم التالي):
            </div>
            <div className="flex flex-wrap gap-2 text-xs">
              {[
                "💧 الماء (3 لتر يومياً)",
                "☕ القهوة السادة",
                "🍵 الشاي الأحمر السادة",
                "🌿 اليانسون الدافئ",
                "🍃 الشاي الأخضر",
              ].map((drink, i) => (
                <span
                  key={i}
                  className="rounded-lg border border-slate-800 bg-slate-900 px-3 py-1.5 font-semibold text-slate-200"
                >
                  {drink}
                </span>
              ))}
            </div>
            <p className="mt-2.5 text-[11px] font-semibold text-rose-400">
              ⚠️ تنبيه صارم: بدون سكر نهائياً ولا حتى «سكر دايت» أو حليب في وقت الصيام!
            </p>
          </div>
        </div>

        {/* Visual Fasting Ring Gauge */}
        <div className="flex flex-col items-center justify-between rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-slate-900 to-slate-950 p-6 text-center lg:col-span-5">
          <div className="w-full flex items-center justify-between text-xs">
            <span className="rounded-full bg-emerald-500/20 px-3 py-1 font-bold text-emerald-300">
              🔥 نافذة الحرق الذاتي (Autophagy & Ketosis)
            </span>
            <span className="font-mono text-slate-400">24 ساعة</span>
          </div>

          {/* SVG Circular Dial */}
          <div className="relative my-4 flex items-center justify-center">
            <svg width="210" height="210" className="-rotate-90 transform">
              <circle
                cx="105"
                cy="105"
                r="84"
                fill="transparent"
                stroke="#1e293b"
                strokeWidth="16"
              />
              <circle
                cx="105"
                cy="105"
                r="84"
                fill="transparent"
                stroke="#10b981"
                strokeWidth="16"
                strokeDasharray={2 * Math.PI * 84}
                strokeDashoffset={
                  2 *
                  Math.PI *
                  84 *
                  (1 - currentProto.fastHours / 24)
                }
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-xs font-semibold text-slate-400">
                ساعات الصيام والحرق
              </span>
              <span className="font-mono text-4xl font-black text-white">
                {currentProto.fastHours}
                <span className="text-base font-normal text-emerald-400">
                  {" "}
                  ساعة
                </span>
              </span>
              <span className="mt-1 rounded-md bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                نافذة الأكل: {currentProto.eatHours} ساعات فقط
              </span>
            </div>
          </div>

          <div className="w-full space-y-2 text-right">
            <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2 text-xs">
              <span className="text-slate-300">الوجبة الأولى (الغداء):</span>
              <span className="font-mono font-bold text-emerald-400">
                02:00 ظهراً (بعد المدرسة)
              </span>
            </div>
            <div className="flex items-center justify-between rounded-xl bg-slate-900 px-3.5 py-2 text-xs">
              <span className="text-slate-300">الوجبة الثانية (العشاء):</span>
              <span className="font-mono font-bold text-sky-400">
                07:00 مساءً (إغلاق الأكل)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: Teacher's Daily Schedule Timeline */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg">
        <div className="mb-6 flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="text-xl font-extrabold text-white">
              جدول يومك التفصيلي (متفصل على مواعيد شغلك كمدرس من 6 ص لـ 10:30 م)
            </h3>
            <p className="text-sm text-slate-400">
              امشِ على التوقيتات دي بالمللي عشان تحول يومك الدراسي في المدرسة لماكينة حرق دهون مجانية
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab("weight_daily")}
            className="inline-flex items-center gap-1.5 self-start rounded-xl bg-emerald-500/15 px-3.5 py-2 text-xs font-bold text-emerald-300 border border-emerald-500/30 transition hover:bg-emerald-500 hover:text-slate-950"
          >
            فتح قائمة مهام اليوم
            <ArrowLeft className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {TEACHER_DAILY_TIMELINE.map((slot, index) => (
            <div
              key={slot.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-950/80 p-5 transition hover:border-emerald-500/40"
            >
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3 py-1.5 font-mono text-xs font-black text-emerald-400 border border-slate-800">
                    {renderTimelineIcon(slot.icon)}
                    {slot.time}
                  </span>
                  <span className="rounded-md bg-amber-500/15 px-2.5 py-1 text-[10px] font-bold text-amber-300">
                    {slot.badge}
                  </span>
                </div>

                <h4 className="mb-3 text-base font-extrabold text-white">
                  {index + 1}. {slot.title}
                </h4>

                <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
                  {slot.highlights.map((pt, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Part 3: The 3 Golden Secrets & Pre-Exam Last 3 Days Glycogen Trick */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Secret 1 & 2: Keto Flu Prevention & Cortisol/Sleep */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-6">
          <h3 className="flex items-center gap-2 text-lg font-extrabold text-white">
            <Sparkles className="h-5 w-5 text-amber-400" />
            أسرار طبية هامة جداً للنجاح بدون تعب أو ثبات وزن
          </h3>

          <div className="rounded-xl border border-sky-500/30 bg-sky-950/15 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-sky-300">
              <AlertTriangle className="h-4 w-4 text-sky-400" />
              1. العلاج السحري لـ «إنفلونزا الكيتو» في أول أسبوع:
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              في أول أسبوع جسمك هيفقد مية وأملاح كتير، فممكن تحس بصداع أو دوخة أو خمول لو معوضتش الأملاح. الحل الفوري:
            </p>
            <ul className="grid grid-cols-1 gap-1.5 text-xs text-slate-200 sm:grid-cols-2">
              <li className="rounded-lg bg-slate-950/70 px-2.5 py-1.5">
                💧 شرب 3 لتر مية يومياً على الأقل
              </li>
              <li className="rounded-lg bg-slate-950/70 px-2.5 py-1.5">
                🧂 زود الملح شوية (هيمالايا أو بحري)
              </li>
              <li className="rounded-lg bg-slate-950/70 px-2.5 py-1.5">
                🍋 عصير ليمون بماء وملح قبل الجري
              </li>
              <li className="rounded-lg bg-slate-950/70 px-2.5 py-1.5">
                💊 حباية «ماغنيسيوم بلس» قبل النوم
              </li>
            </ul>
          </div>

          <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/15 p-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-bold text-indigo-300">
              <Moon className="h-4 w-4 text-indigo-400" />
              2. النوم المبكر والسيطرة على هرمون «الكورتيزول»:
            </div>
            <p className="text-xs leading-relaxed text-slate-300">
              لو بتسهر بالليل، جسمك هيفرز هرمون الكورتيزول اللي بيحبس مية وبيوقف الحرق ويجوعك بالليل! بما إنك بتصحى 6 الصبح للمدرسة، لازم الساعة 10 أو 11 بالكتير تكون نايم (7-8 ساعات)، وده هيعودك كمان على الصحيان الفجر ليوم اختبار الجيش.
            </p>
          </div>
        </div>

        {/* Secret 3: Interactive Last-Week Pre-Exam Glycogen Supercompensation Trick */}
        <div className="flex flex-col justify-between rounded-2xl border border-amber-500/40 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 p-6 lg:col-span-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-300">
                <BatteryCharging className="h-4 w-4" />
                خدعة الأسبوع الأخير قبل الاختبار الرياضي
              </span>
              <button
                type="button"
                onClick={() => setPreExamMode((m) => !m)}
                className={`rounded-xl px-3 py-1.5 text-xs font-bold transition ${
                  preExamMode
                    ? "bg-amber-400 text-slate-950"
                    : "border border-amber-500/40 bg-slate-950 text-amber-300 hover:bg-amber-500/20"
                }`}
              >
                {preExamMode ? "✓ وضع شحن الاختبار معروض" : "استعراض جدول الـ 3 أيام"}
              </button>
            </div>

            <h3 className="text-lg font-extrabold text-white">
              إزاي تملى عضلاتك «جليكوجين» وطاقة رهيبة قبل يوم جري الـ 1500 متر بدون زيادة وزنك؟
            </h3>

            <p className="text-xs leading-relaxed text-slate-300">
              الكيتو بيخلي العضلات مفيهاش «جليكوجين» (طاقة سريعة)، فممكن تتعب بسرعة في سباق الجري يوم الاختبار.{" "}
              <strong className="text-amber-300">
                الحل الذكي قبل الاختبار الرياضي بـ 3 أيام فقط:
              </strong>{" "}
              تخرج من الكيتو بطريقة صحية محسوبة وتمنع الدهون تماماً!
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-emerald-500/30 bg-slate-950/80 p-3.5">
                <div className="text-xs font-bold text-emerald-400">
                  ✓ تدخل في أكلك (بكميات محسوبة):
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                  <li>• شوفان مسلوق بالماء</li>
                  <li>• بطاطا مسلوقة</li>
                  <li>• فاكهة طاقة: موز وتفاح</li>
                  <li>• أرز بسمتي مسلوق بكميات قليلة</li>
                  <li>• صدور فراخ مشوية / بياض بيض</li>
                </ul>
              </div>
              <div className="rounded-xl border border-rose-500/30 bg-slate-950/80 p-3.5">
                <div className="text-xs font-bold text-rose-400">
                  ✗ تمنع تماماً في الـ 3 أيام دول:
                </div>
                <ul className="mt-1.5 space-y-1 text-xs text-slate-200">
                  <li>• منع السمنة والزبدة والزيوت</li>
                  <li>• منع المكسرات والفول السوداني</li>
                  <li>• منع اللحوم الدسمة</li>
                  <li>• النتيجة: شحن العضلات 100% بدون زيادة جرام دهون على الميزان!</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-950/30 p-3.5 text-xs text-emerald-200">
            🎯 <strong>النتيجة المتوقعة في شهر 1:</strong> وزنك 76-78 كجم على الميزان (ناجح رسمياً تحت حد الـ 80 كجم)، وبتجري الـ 1500 متر في 6 دقائق زي الطلقة!
          </div>
        </div>
      </div>
    </div>
  );
}
