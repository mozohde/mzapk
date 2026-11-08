"use client";

import React, { useState, useEffect } from "react";
import {
  MILITARY_EXERCISES,
  RUNNING_PROGRESSION_STAGES,
  ExerciseItem,
} from "@/lib/plan-data";
import ExerciseMotionGif from "./ExerciseMotionGif";
import {
  Play,
  Pause,
  RotateCcw,
  Video,
  ExternalLink,
  Trophy,
  Timer,
  Dumbbell,
  Plus,
  Trash2,
  X,
  Award,
} from "lucide-react";

export interface WorkoutLogItem {
  id: number;
  date: string;
  workoutType: string;
  runMinutes: number;
  runDistanceMeters: number;
  pushupsMax: number;
  situpsMax: number;
  pullupsMax: number;
  squatsTotal: number;
  burpeesTotal: number;
  circuitsCompleted: number;
  notes: string;
}

interface WorkoutsBootcampSectionProps {
  workouts: WorkoutLogItem[];
  onWorkoutAdded: (workout: WorkoutLogItem) => void;
  onWorkoutDeleted: (id: number) => void;
}

export default function WorkoutsBootcampSection({
  workouts,
  onWorkoutAdded,
  onWorkoutDeleted,
}: WorkoutsBootcampSectionProps) {
  // Running Interval Timer State
  const [selectedStageIdx, setSelectedStageIdx] = useState(0);
  const currentStage = RUNNING_PROGRESSION_STAGES[selectedStageIdx];

  const [timerRunning, setTimerRunning] = useState(false);
  const [phase, setPhase] = useState<"run" | "walk">("run");
  const [currentRound, setCurrentRound] = useState(1);
  const [secondsLeft, setSecondsLeft] = useState(currentStage.runSeconds);

  // Per-exercise live circuit set counter (out of 4 sets)
  const [completedSets, setCompletedSets] = useState<Record<string, number>>({
    pushups: 0,
    situps: 0,
    pullups: 0,
    squats: 0,
    burpees: 0,
    run_rope: 0,
  });

  // Active YouTube Modal
  const [activeVideoExercise, setActiveVideoExercise] =
    useState<ExerciseItem | null>(null);

  // Workout Log Form State
  const [submitting, setSubmitting] = useState(false);
  const [formPushups, setFormPushups] = useState("15");
  const [formSitups, setFormSitups] = useState("25");
  const [formPullups, setFormPullups] = useState("3");
  const [formSquats, setFormSquats] = useState("80");
  const [formBurpees, setFormBurpees] = useState("40");
  const [formRunMinutes, setFormRunMinutes] = useState("24");
  const [formRunMeters, setFormRunMeters] = useState("1200");
  const [formCircuits, setFormCircuits] = useState("4");
  const [formNotes, setFormNotes] = useState("");

  // Reset interval timer when stage changes
  useEffect(() => {
    setTimerRunning(false);
    setPhase("run");
    setCurrentRound(1);
    setSecondsLeft(RUNNING_PROGRESSION_STAGES[selectedStageIdx].runSeconds);
  }, [selectedStageIdx]);

  // Countdown tick
  useEffect(() => {
    if (!timerRunning) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;

        // Transition phase or round
        if (phase === "run" && currentStage.walkSeconds > 0) {
          setPhase("walk");
          return currentStage.walkSeconds;
        } else {
          if (currentRound < currentStage.rounds) {
            setCurrentRound((r) => r + 1);
            setPhase("run");
            return currentStage.runSeconds;
          } else {
            setTimerRunning(false);
            return 0;
          }
        }
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [timerRunning, phase, currentRound, currentStage]);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`;
  };

  // Calculate Military Readiness Score from latest workout log
  const latestWorkout = workouts[0] || {
    pushupsMax: 12,
    situpsMax: 22,
    pullupsMax: 2,
    runDistanceMeters: 1200,
  };

  const pushupScore = Math.min(100, Math.round((latestWorkout.pushupsMax / 30) * 100));
  const situpScore = Math.min(100, Math.round((latestWorkout.situpsMax / 40) * 100));
  const pullupScore = Math.min(100, Math.round((latestWorkout.pullupsMax / 10) * 100));
  const runScore = Math.min(
    100,
    Math.round((latestWorkout.runDistanceMeters / 1500) * 100)
  );
  const overallReadiness = Math.round(
    (pushupScore + situpScore + pullupScore + runScore) / 4
  );

  const handleLogWorkout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch("/api/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "add_workout",
          workoutType: "circuit",
          pushupsMax: Number(formPushups),
          situpsMax: Number(formSitups),
          pullupsMax: Number(formPullups),
          squatsTotal: Number(formSquats),
          burpeesTotal: Number(formBurpees),
          runMinutes: Number(formRunMinutes),
          runDistanceMeters: Number(formRunMeters),
          circuitsCompleted: Number(formCircuits),
          notes:
            formNotes.trim() ||
            "تمرين جري العصر + 4 دوائر مقاومة منزلية على السجادة",
        }),
      });
      const data = await res.json();
      if (data.workout) {
        onWorkoutAdded(data.workout);
        setFormNotes("");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Banner: Military Readiness & Circuit Progress */}
      <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-l from-slate-900 via-slate-900 to-emerald-950/60 p-6 shadow-xl">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400">
              <Award className="h-4 w-4" />
              التأهيل البدني لاختبار الكلية الحربية / الجيش للمدرسين (بدون جيم)
            </div>
            <h2 className="text-2xl font-extrabold text-white md:text-3xl">
              معسكر اللياقة المنزلي وخطة الـ 1500 متر
            </h2>
            <p className="max-w-3xl text-sm leading-relaxed text-slate-300">
              اختبار اللياقة بيركز على 4 ركائز أساسية:{" "}
              <span className="font-bold text-emerald-400">
                الجري (1500 متر)، الضغط (30 عدة)، البطن (40 عدة)، والعقلة (8-10 عدات)
              </span>
              ، بالإضافة إلى السكوات والبيربي لحرق الدهون بسرعة قصوى في البيت على السجادة.
            </p>
          </div>

          {/* Readiness Gauge */}
          <div className="flex items-center gap-4 rounded-2xl border border-slate-700/80 bg-slate-950/80 px-5 py-4">
            <div className="text-right">
              <div className="text-xs font-medium text-slate-400">
                مؤشر الجاهزية لاختبار الجيش
              </div>
              <div className="font-mono text-3xl font-black text-emerald-400">
                {overallReadiness}%
              </div>
              <div className="text-[11px] text-amber-400">
                بناءً على آخر أرقامك المسجلة
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-slate-300">
                ضغط:{" "}
                <span className="font-mono font-bold text-white">
                  {latestWorkout.pushupsMax}/30
                </span>
              </div>
              <div className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-slate-300">
                بطن:{" "}
                <span className="font-mono font-bold text-white">
                  {latestWorkout.situpsMax}/40
                </span>
              </div>
              <div className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-slate-300">
                عقلة:{" "}
                <span className="font-mono font-bold text-white">
                  {latestWorkout.pullupsMax}/10
                </span>
              </div>
              <div className="rounded-lg bg-slate-900 px-2.5 py-1.5 text-slate-300">
                جري:{" "}
                <span className="font-mono font-bold text-white">
                  {latestWorkout.runDistanceMeters}/1500م
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Part 1: Interactive 1500m Running Progression & Live Interval Timer */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 p-6 shadow-lg">
        <div className="mb-5 flex flex-col justify-between gap-3 md:flex-row md:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-xl font-bold text-white">
              <Timer className="h-5 w-5 text-emerald-400" />
              خطة تدرج الجري (من 5 دقائق حالياً إلى 1500 متر في 6 دقائق)
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              اختر المرحلة الحالية وشغّل مؤقت الفواصل التفاعلي أثناء الجري الساعة 4:30 عصراً
            </p>
          </div>
          <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-300">
            ⚡ تذكير الساعة 4:00 عصراً: اشرب كوب ماء + ربع ملعقة ملح + عصرة ليمونة قبل الجري بـ 30 دقيقة!
          </div>
        </div>

        {/* Stage Tabs */}
        <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {RUNNING_PROGRESSION_STAGES.map((stage, idx) => {
            const active = selectedStageIdx === idx;
            return (
              <button
                key={stage.stageNumber}
                type="button"
                onClick={() => setSelectedStageIdx(idx)}
                className={`flex flex-col items-start rounded-xl border p-4 text-right transition ${
                  active
                    ? "border-emerald-500 bg-emerald-500/15 shadow-md shadow-emerald-950/50"
                    : "border-slate-800 bg-slate-950/60 hover:border-slate-700"
                }`}
              >
                <span className="mb-1 inline-flex items-center rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-bold text-emerald-400">
                  {stage.period}
                </span>
                <span className="font-bold text-white">{stage.title}</span>
                <span className="mt-2 font-mono text-xs text-amber-400">
                  إجمالي الجلسة: {stage.totalMinutes} دقيقة ({stage.rounds} جولات)
                </span>
              </button>
            );
          })}
        </div>

        {/* Active Stage Details + Live Interval Stopwatch */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/70 p-5 lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-emerald-400">
                {currentStage.schedule}
              </span>
              <span className="rounded-full bg-slate-800 px-3 py-1 font-mono text-xs text-slate-300">
                المرحلة {currentStage.stageNumber} من 4
              </span>
            </div>
            <p className="text-base font-semibold leading-relaxed text-white">
              {currentStage.description}
            </p>
            <div className="rounded-lg border border-slate-800 bg-slate-900/90 p-3.5 text-xs leading-relaxed text-slate-300">
              <strong className="text-amber-400">نصيحة المدرب: </strong>
              {currentStage.tip}
            </div>
          </div>

          {/* Live Interval Timer Box */}
          <div className="flex flex-col items-center justify-between rounded-xl border border-emerald-500/30 bg-gradient-to-b from-slate-950 to-emerald-950/30 p-5 text-center lg:col-span-5">
            <div className="flex w-full items-center justify-between text-xs">
              <span
                className={`rounded-full px-3 py-1 font-bold ${
                  phase === "run"
                    ? "bg-emerald-500/20 text-emerald-300"
                    : "bg-sky-500/20 text-sky-300"
                }`}
              >
                {phase === "run" ? "🏃 وضع الجري النشط" : "🚶 وضع المشي السريع والتنفس"}
              </span>
              <span className="font-mono text-slate-300">
                الجولة {currentRound} / {currentStage.rounds}
              </span>
            </div>

            <div className="my-4 font-mono text-5xl font-black tracking-wider text-white">
              {formatTime(secondsLeft)}
            </div>

            <div className="flex w-full items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setTimerRunning((r) => !r)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
              >
                {timerRunning ? (
                  <>
                    <Pause className="h-4 w-4" /> إيقاف مؤقت
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4" /> ابدأ مؤقت الجري
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setPhase("run");
                  setCurrentRound(1);
                  setSecondsLeft(currentStage.runSeconds);
                }}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-3.5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-slate-700"
              >
                <RotateCcw className="h-4 w-4" />
                إعادة
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Part 2: The 6 Military Exercises Grid with GIF Animations, Videos & Links */}
      <div className="space-y-4">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
          <div>
            <h3 className="flex items-center gap-2 text-xl font-bold text-white">
              <Dumbbell className="h-5 w-5 text-emerald-400" />
              التمارين المعتمدة (صور GIF متحركة + فيديوهات الشرح + روابط يوتيوب)
            </h3>
            <p className="text-sm text-slate-400">
              العب التمارين بنظام دائري (Circuit) بعد العودة من الجري وجسمك سخن: ورا بعض ثم راحة دقيقتين وكرر الدائرة 4 مرات
            </p>
          </div>
          <button
            type="button"
            onClick={() =>
              setCompletedSets({
                pushups: 0,
                situps: 0,
                pullups: 0,
                squats: 0,
                burpees: 0,
                run_rope: 0,
              })
            }
            className="self-start rounded-xl border border-slate-700 bg-slate-800/90 px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-emerald-500/40 hover:text-white"
          >
            تصفير عداد المجموعات اليومي
          </button>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          {MILITARY_EXERCISES.map((ex) => {
            const doneCount = completedSets[ex.id] || 0;
            return (
              <div
                key={ex.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/95 p-5 shadow-lg transition hover:border-emerald-500/40"
              >
                <div>
                  {/* Card Header */}
                  <div className="mb-3 flex items-start justify-between gap-2">
                    <div>
                      <span
                        className={`inline-block rounded-md px-2 py-0.5 text-[11px] font-bold ${
                          ex.category === "اختبار أساسي للجيش"
                            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                            : "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                        }`}
                      >
                        {ex.category}
                      </span>
                      <h4 className="mt-1.5 text-lg font-extrabold text-white">
                        {ex.name}
                      </h4>
                      <p className="font-mono text-xs text-slate-400">
                        {ex.englishName}
                      </p>
                    </div>
                    <div className="rounded-xl border border-slate-800 bg-slate-950 px-3 py-1.5 text-left">
                      <div className="text-[10px] text-slate-400">هدف الاختبار</div>
                      <div className="font-mono text-xs font-bold text-emerald-400">
                        {ex.armyTarget}
                      </div>
                    </div>
                  </div>

                  {/* Animated Motion GIF Component */}
                  <div className="mb-4">
                    <ExerciseMotionGif
                      type={ex.animationType}
                      title={ex.englishName}
                    />
                  </div>

                  {/* Start vs Target Badges */}
                  <div className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-950/80 p-2.5 text-xs">
                    <div>
                      <span className="block text-[10px] text-slate-400">
                        نقطة البداية الآن:
                      </span>
                      <span className="font-semibold text-slate-200">
                        {ex.currentStart}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-slate-400">
                        معدل الحرق:
                      </span>
                      <span className="font-semibold text-amber-400">
                        {ex.caloriesBurnedPerSet}
                      </span>
                    </div>
                  </div>

                  {/* How to Perform Steps */}
                  <div className="mb-4 space-y-1.5">
                    <div className="text-xs font-bold text-slate-300">
                      طريقة الأداء الصحيحة:
                    </div>
                    <ul className="space-y-1 text-xs leading-relaxed text-slate-300">
                      {ex.howToPerform.map((step, i) => (
                        <li key={i} className="flex items-start gap-1.5">
                          <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" />
                          <span>{step}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Coach Secret */}
                  <div className="mb-4 rounded-xl border border-amber-500/20 bg-amber-500/5 p-2.5 text-xs text-amber-200/90">
                    <strong className="text-amber-400">💡 سر النجاح: </strong>
                    {ex.coachSecret}
                  </div>
                </div>

                {/* Bottom Action Buttons: Video Modal, YouTube Link, and Set Counter */}
                <div className="space-y-2.5 border-t border-slate-800 pt-3">
                  {/* Video & Links Row */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveVideoExercise(ex)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-rose-600/90 px-3 py-2 text-xs font-bold text-white transition hover:bg-rose-500"
                    >
                      <Video className="h-4 w-4" />
                      تشغيل فيديو التمرين
                    </button>
                    <a
                      href={ex.youtubeWatchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/50 hover:text-white"
                      title="فتح الفيديو على يوتيوب"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      فيديو مباشر
                    </a>
                    <a
                      href={ex.youtubeSearchUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-amber-500/50 hover:text-amber-300"
                      title="شروحات إضافية بالعربي على يوتيوب"
                    >
                      شروحات عربي
                    </a>
                  </div>

                  {/* Interactive 4-Set Tracker on Card */}
                  <div className="flex items-center justify-between rounded-xl bg-slate-950 px-3 py-2">
                    <span className="text-xs font-semibold text-slate-300">
                      مجموعات اليوم:{" "}
                      <span className="font-mono font-bold text-emerald-400">
                        {doneCount} / 4
                      </span>
                    </span>
                    <div className="flex items-center gap-1.5">
                      {[1, 2, 3, 4].map((setNum) => (
                        <button
                          key={setNum}
                          type="button"
                          onClick={() =>
                            setCompletedSets((prev) => ({
                              ...prev,
                              [ex.id]:
                                prev[ex.id] === setNum ? setNum - 1 : setNum,
                            }))
                          }
                          className={`h-7 w-7 rounded-lg font-mono text-xs font-bold transition ${
                            doneCount >= setNum
                              ? "bg-emerald-500 text-slate-950 shadow-sm shadow-emerald-500/50"
                              : "bg-slate-800 text-slate-400 hover:bg-slate-700"
                          }`}
                        >
                          {setNum}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Part 3: Log Workout & Track Reps Progress in DB */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleLogWorkout}
          className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-5"
        >
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            <Plus className="h-5 w-5 text-emerald-400" />
            تسجيل أرقام تمرين اليوم (لحساب جاهزية الاختبار)
          </h3>
          <p className="text-xs text-slate-400">
            سجّل أقصى عدد عدات وصلت له اليوم لمتابعة تطورك أسبوعياً نحو الدرجة النهائية
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                أقصى عدات ضغط (الهدف 30)
              </label>
              <input
                type="number"
                min="0"
                max="200"
                value={formPushups}
                onChange={(e) => setFormPushups(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                أقصى عدات بطن (الهدف 40)
              </label>
              <input
                type="number"
                min="0"
                max="200"
                value={formSitups}
                onChange={(e) => setFormSitups(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                عدات العقلة (الهدف 10)
              </label>
              <input
                type="number"
                min="0"
                max="50"
                value={formPullups}
                onChange={(e) => setFormPullups(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                مسافة الجري بالمتر (الهدف 1500م)
              </label>
              <input
                type="number"
                min="0"
                max="15000"
                step="50"
                value={formRunMeters}
                onChange={(e) => setFormRunMeters(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                زمن الجري/الكارديو (دقائق)
              </label>
              <input
                type="number"
                min="0"
                max="180"
                value={formRunMinutes}
                onChange={(e) => setFormRunMinutes(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 font-mono text-sm text-white focus:border-emerald-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-slate-300">
                إجمالي عدات السكوات + البيربي
              </label>
              <div className="flex gap-1.5">
                <input
                  type="number"
                  min="0"
                  placeholder="سكوات"
                  value={formSquats}
                  onChange={(e) => setFormSquats(e.target.value)}
                  className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 font-mono text-xs text-white"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="بيربي"
                  value={formBurpees}
                  onChange={(e) => setFormBurpees(e.target.value)}
                  className="w-1/2 rounded-xl border border-slate-700 bg-slate-950 px-2 py-2 font-mono text-xs text-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs text-slate-300">
              ملاحظات التمرين
            </label>
            <input
              type="text"
              placeholder="مثال: جري فواصل 24 دقيقة + 4 مجموعات على السجادة"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-emerald-500 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-xl bg-emerald-500 py-3 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-950/50 transition hover:bg-emerald-400 disabled:opacity-50"
          >
            {submitting ? "جاري الحفظ..." : "حفظ تمرين اليوم وتحديث مؤشر الجاهزية"}
          </button>
        </form>

        {/* Workout History List */}
        <div className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/90 p-6 lg:col-span-7">
          <h3 className="flex items-center gap-2 text-lg font-bold text-white">
            <Trophy className="h-5 w-5 text-amber-400" />
            سجل التمارين وتطور اللياقة العسكرية ({workouts.length} جلسات)
          </h3>

          <div className="max-h-[380px] space-y-3 overflow-y-auto pl-1">
            {workouts.map((w) => (
              <div
                key={w.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950/80 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-xs font-bold text-emerald-400">
                      {w.date}
                    </span>
                    <span className="text-xs font-semibold text-slate-300">
                      {w.notes || "جلسة تدريب عسكري منزلي"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2 text-xs">
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-slate-300">
                      ضغط:{" "}
                      <strong className="font-mono text-emerald-400">
                        {w.pushupsMax}
                      </strong>
                    </span>
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-slate-300">
                      بطن:{" "}
                      <strong className="font-mono text-emerald-400">
                        {w.situpsMax}
                      </strong>
                    </span>
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-slate-300">
                      عقلة:{" "}
                      <strong className="font-mono text-emerald-400">
                        {w.pullupsMax}
                      </strong>
                    </span>
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-slate-300">
                      جري:{" "}
                      <strong className="font-mono text-amber-400">
                        {w.runDistanceMeters}م ({w.runMinutes} د)
                      </strong>
                    </span>
                    <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-slate-300">
                      سكوات: <strong className="font-mono">{w.squatsTotal}</strong> •
                      بيربي: <strong className="font-mono">{w.burpeesTotal}</strong>
                    </span>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await fetch("/api/tracker", {
                      method: "POST",
                      headers: { "Content-Type": "application/json" },
                      body: JSON.stringify({ action: "delete_workout", id: w.id }),
                    });
                    onWorkoutDeleted(w.id);
                  }}
                  className="self-end rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-400 sm:self-center"
                  title="حذف السجل"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Embedded YouTube Modal */}
      {activeVideoExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-4 backdrop-blur-md">
          <div className="w-full max-w-3xl overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
              <div>
                <h4 className="font-bold text-white">
                  فيديو شرح الأداء الصحيح: {activeVideoExercise.name}
                </h4>
                <p className="text-xs text-emerald-400">
                  الهدف في الاختبار: {activeVideoExercise.armyTarget}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveVideoExercise(null)}
                className="rounded-lg bg-slate-800 p-2 text-slate-300 hover:bg-slate-700 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="aspect-video w-full bg-black">
              <iframe
                src={activeVideoExercise.videoEmbedUrl}
                title={activeVideoExercise.name}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 px-5 py-3.5 text-xs">
              <span className="text-slate-300">
                💡 {activeVideoExercise.coachSecret}
              </span>
              <div className="flex items-center gap-2">
                <a
                  href={activeVideoExercise.youtubeWatchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 font-bold text-white hover:bg-rose-500"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  فتح على يوتيوب
                </a>
                <button
                  type="button"
                  onClick={() => setActiveVideoExercise(null)}
                  className="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 font-semibold text-slate-300 hover:text-white"
                >
                  إغلاق
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
