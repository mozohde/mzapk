"use client";

import React, { useState } from "react";
import { Pause, Play, Sparkles } from "lucide-react";

interface ExerciseMotionGifProps {
  type: "pushup" | "situp" | "pullup" | "squat" | "burpee" | "run_rope";
  title: string;
}

export default function ExerciseMotionGif({
  type,
  title,
}: ExerciseMotionGifProps) {
  const [paused, setPaused] = useState(false);

  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-700/80 bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950/40 p-3 shadow-inner">
      {/* Top HUD Bar */}
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 font-bold text-emerald-300">
          <span
            className={`h-2 w-2 rounded-full bg-emerald-400 ${
              paused ? "" : "animate-ping"
            }`}
          />
          GIF توضيحي للحركة
        </span>
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="inline-flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/80 px-2 py-1 text-[11px] text-slate-300 transition hover:border-emerald-500/50 hover:text-white"
          title={paused ? "تشغيل الحركة" : "إيقاف مؤقت"}
        >
          {paused ? <Play className="h-3 w-3" /> : <Pause className="h-3 w-3" />}
          {paused ? "تشغيل" : "إيقاف"}
        </button>
      </div>

      {/* Tactical Grid Background */}
      <div
        className="relative flex h-44 w-full items-center justify-center rounded-lg border border-slate-800/90 bg-slate-950/70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(16, 185, 129, 0.14) 1px, transparent 0)",
          backgroundSize: "16px 16px",
        }}
      >
        {/* Exercise Specific Animated SVG */}
        {type === "pushup" && <PushupAnimation paused={paused} />}
        {type === "situp" && <SitupAnimation paused={paused} />}
        {type === "pullup" && <PullupAnimation paused={paused} />}
        {type === "squat" && <SquatAnimation paused={paused} />}
        {type === "burpee" && <BurpeeAnimation paused={paused} />}
        {type === "run_rope" && <RunRopeAnimation paused={paused} />}

        {/* Bottom Biomechanics Cue */}
        <div className="pointer-events-none absolute inset-x-2 bottom-2 flex items-center justify-between rounded-md bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-300 backdrop-blur-sm">
          <span className="flex items-center gap-1 text-emerald-400 font-semibold">
            <Sparkles className="h-3 w-3" />
            {type === "pushup" && "الظهر مستقيم 180° • الصدر يقترب للأرض"}
            {type === "situp" && "تثبيت القدمين • لمس الركبة بالكوع"}
            {type === "pullup" && "قبضة أوسع من الكتف • الذقن أعلى البار"}
            {type === "squat" && "الحوض للخلف كالجلوس على كرسي • ظهر مفرود"}
            {type === "burpee" && "وقوف ← قرفصاء ← ضغط ← قفزة عالية"}
            {type === "run_rope" && "إيقاع تنفس منتظم • خطوة سريعة خفيفة"}
          </span>
          <span className="font-mono text-[10px] text-amber-400">{title}</span>
        </div>
      </div>
    </div>
  );
}

function PushupAnimation({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 260 130" className="h-full w-full max-w-[260px]">
      <style>{`
        @keyframes pushupBody {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(18px) rotate(6deg); }
        }
        @keyframes pushupElbow {
          0%, 100% { d: path("M 185 52 L 185 75 L 185 96"); }
          50% { d: path("M 185 70 L 170 84 L 185 96"); }
        }
        .anim-pushup-body {
          transform-origin: 65px 95px;
          animation: pushupBody 2.2s ease-in-out infinite;
          animation-play-state: ${paused ? "paused" : "running"};
        }
      `}</style>
      {/* Floor Mat */}
      <line
        x1="30"
        y1="98"
        x2="230"
        y2="98"
        stroke="#10b981"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <rect x="40" y="98" width="180" height="4" rx="2" fill="#065f46" />

      {/* Moving Body Group */}
      <g className="anim-pushup-body">
        {/* Feet on floor */}
        <circle cx="65" cy="94" r="4" fill="#f59e0b" />
        {/* Legs & Torso straight plank line */}
        <line
          x1="65"
          y1="92"
          x2="130"
          y2="72"
          stroke="#38bdf8"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <line
          x1="130"
          y1="72"
          x2="188"
          y2="54"
          stroke="#10b981"
          strokeWidth="8"
          strokeLinecap="round"
        />
        {/* Head */}
        <circle cx="204" cy="49" r="10" fill="#f8fafc" stroke="#10b981" strokeWidth="2.5" />
        {/* Shoulder joint */}
        <circle cx="185" cy="55" r="4.5" fill="#f59e0b" />
      </g>

      {/* Arms anchored to hands on floor */}
      <circle cx="185" cy="95" r="4" fill="#f59e0b" />
      <line
        x1="185"
        y1="95"
        x2="176"
        y2="76"
        stroke="#f59e0b"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <line
        x1="176"
        y1="76"
        x2="185"
        y2="62"
        stroke="#f59e0b"
        strokeWidth="5"
        strokeLinecap="round"
      />

      {/* Direction Arrows */}
      <text x="20" y="28" fill="#94a3b8" fontSize="10" fontWeight="bold">
        شهيق (نزول) ↓ • زفير (دفع) ↑
      </text>
    </svg>
  );
}

function SitupAnimation({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 260 130" className="h-full w-full max-w-[260px]">
      <style>{`
        @keyframes situpTorso {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(52deg); }
        }
        .anim-situp-torso {
          transform-origin: 115px 92px;
          animation: situpTorso 2.4s ease-in-out infinite;
          animation-play-state: ${paused ? "paused" : "running"};
        }
      `}</style>
      {/* Floor Mat */}
      <line x1="30" y1="98" x2="230" y2="98" stroke="#10b981" strokeWidth="3" />
      {/* Sofa/Bed Anchor on feet */}
      <rect x="192" y="76" width="26" height="22" rx="4" fill="#334155" stroke="#64748b" />
      <text x="195" y="90" fill="#cbd5e1" fontSize="7">
        تثبيت
      </text>

      {/* Static Bent Legs */}
      <line
        x1="115"
        y1="92"
        x2="155"
        y2="58"
        stroke="#38bdf8"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <line
        x1="155"
        y1="58"
        x2="192"
        y2="94"
        stroke="#38bdf8"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <circle cx="155" cy="58" r="4" fill="#f59e0b" />
      <circle cx="115" cy="92" r="5" fill="#f59e0b" />

      {/* Curling Torso + Head + Arms */}
      <g className="anim-situp-torso">
        <line
          x1="115"
          y1="92"
          x2="58"
          y2="88"
          stroke="#10b981"
          strokeWidth="8"
          strokeLinecap="round"
        />
        <circle cx="44" cy="85" r="10" fill="#f8fafc" stroke="#10b981" strokeWidth="2.5" />
        {/* Arm reaching toward knee */}
        <line
          x1="65"
          y1="86"
          x2="95"
          y2="72"
          stroke="#f59e0b"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
      </g>

      <text x="20" y="26" fill="#10b981" fontSize="10" fontWeight="bold">
        هدف الجيش: 40 عدة صحيحة
      </text>
    </svg>
  );
}

function PullupAnimation({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 260 130" className="h-full w-full max-w-[260px]">
      <style>{`
        @keyframes pullupBody {
          0%, 100% { transform: translateY(20px); }
          50% { transform: translateY(-10px); }
        }
        .anim-pullup-body {
          animation: pullupBody 2.4s ease-in-out infinite;
          animation-play-state: ${paused ? "paused" : "running"};
        }
      `}</style>
      {/* Pullup Bar */}
      <line x1="70" y1="22" x2="190" y2="22" stroke="#f59e0b" strokeWidth="5" strokeLinecap="round" />
      {/* Hands on Bar */}
      <circle cx="110" cy="22" r="4" fill="#10b981" />
      <circle cx="150" cy="22" r="4" fill="#10b981" />

      {/* Moving Athlete Body */}
      <g className="anim-pullup-body">
        {/* Head */}
        <circle cx="130" cy="34" r="9" fill="#f8fafc" stroke="#10b981" strokeWidth="2.5" />
        {/* Shoulders */}
        <line x1="112" y1="46" x2="148" y2="46" stroke="#10b981" strokeWidth="6" strokeLinecap="round" />
        {/* Torso */}
        <line x1="130" y1="46" x2="130" y2="78" stroke="#10b981" strokeWidth="8" strokeLinecap="round" />
        {/* Legs */}
        <line x1="126" y1="78" x2="124" y2="105" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
        <line x1="134" y1="78" x2="136" y2="105" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
        {/* Forearms connecting toward bar */}
        <line x1="112" y1="46" x2="110" y2="18" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <line x1="148" y1="46" x2="150" y2="18" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
      </g>

      <text x="16" y="42" fill="#94a3b8" fontSize="9.5">
        الذقن فوق البار ↑
      </text>
    </svg>
  );
}

function SquatAnimation({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 260 130" className="h-full w-full max-w-[260px]">
      <style>{`
        @keyframes squatUpper {
          0%, 100% { transform: translate(0px, 0px); }
          50% { transform: translate(-10px, 22px); }
        }
        .anim-squat-upper {
          animation: squatUpper 2.2s ease-in-out infinite;
          animation-play-state: ${paused ? "paused" : "running"};
        }
      `}</style>
      {/* Floor */}
      <line x1="50" y1="100" x2="210" y2="100" stroke="#10b981" strokeWidth="3" />
      {/* Invisible Chair Guide */}
      <polyline
        points="102,100 102,78 122,78"
        fill="none"
        stroke="#475569"
        strokeWidth="2"
        strokeDasharray="3 3"
      />

      {/* Lower Shin */}
      <line x1="142" y1="98" x2="146" y2="72" stroke="#38bdf8" strokeWidth="6" strokeLinecap="round" />
      <circle cx="142" cy="98" r="4" fill="#f59e0b" />

      {/* Moving Upper Body + Thighs */}
      <g className="anim-squat-upper">
        {/* Thigh */}
        <line x1="146" y1="72" x2="122" y2="56" stroke="#38bdf8" strokeWidth="7" strokeLinecap="round" />
        {/* Torso */}
        <line x1="122" y1="56" x2="132" y2="26" stroke="#10b981" strokeWidth="8" strokeLinecap="round" />
        {/* Head */}
        <circle cx="135" cy="15" r="8.5" fill="#f8fafc" stroke="#10b981" strokeWidth="2" />
        {/* Arms extended forward for balance */}
        <line x1="130" y1="32" x2="162" y2="34" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
      </g>

      <text x="18" y="28" fill="#10b981" fontSize="10" fontWeight="bold">
        4 مجموعات × 20 عدة
      </text>
    </svg>
  );
}

function BurpeeAnimation({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 260 130" className="h-full w-full max-w-[260px]">
      <style>{`
        @keyframes burpeePulse {
          0%, 100% { opacity: 1; transform: translateY(0px); }
          50% { opacity: 0.95; transform: translateY(-6px); }
        }
        .anim-burpee-stage {
          animation: burpeePulse 1.6s ease-in-out infinite;
          animation-play-state: ${paused ? "paused" : "running"};
        }
      `}</style>
      <line x1="20" y1="100" x2="240" y2="100" stroke="#10b981" strokeWidth="2.5" />

      {/* Phase 1: Squat Down */}
      <g transform="translate(35, 0)">
        <circle cx="20" cy="48" r="7" fill="#94a3b8" />
        <line x1="20" y1="56" x2="12" y2="78" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
        <line x1="12" y1="78" x2="24" y2="96" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
        <text x="5" y="28" fill="#94a3b8" fontSize="9">
          1. قرفصاء
        </text>
      </g>

      {/* Phase 2: Plank Kick */}
      <g transform="translate(95, 0)">
        <circle cx="52" cy="70" r="6.5" fill="#38bdf8" />
        <line x1="10" y1="94" x2="45" y2="74" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
        <line x1="45" y1="74" x2="45" y2="96" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <text x="12" y="28" fill="#38bdf8" fontSize="9">
          2. وضع ضغط
        </text>
      </g>

      {/* Phase 3: Explosive Jump */}
      <g transform="translate(185, 0)" className="anim-burpee-stage">
        <circle cx="25" cy="30" r="7.5" fill="#f8fafc" stroke="#10b981" strokeWidth="2" />
        <line x1="25" y1="38" x2="25" y2="66" stroke="#10b981" strokeWidth="6" strokeLinecap="round" />
        <line x1="25" y1="42" x2="12" y2="18" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <line x1="25" y1="42" x2="38" y2="18" stroke="#f59e0b" strokeWidth="4" strokeLinecap="round" />
        <line x1="25" y1="66" x2="18" y2="90" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="25" y1="66" x2="32" y2="90" stroke="#38bdf8" strokeWidth="4.5" strokeLinecap="round" />
        <text x="5" y="14" fill="#10b981" fontSize="9" fontWeight="bold">
          3. قفزة عالية!
        </text>
      </g>
    </svg>
  );
}

function RunRopeAnimation({ paused }: { paused: boolean }) {
  return (
    <svg viewBox="0 0 260 130" className="h-full w-full max-w-[260px]">
      <style>{`
        @keyframes runnerBounce {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-9px); }
        }
        @keyframes ropeArc {
          0%, 100% { stroke-dashoffset: 0; }
          50% { stroke-dashoffset: 40; }
        }
        .anim-runner {
          animation: runnerBounce 0.9s ease-in-out infinite;
          animation-play-state: ${paused ? "paused" : "running"};
        }
      `}</style>
      <line x1="30" y1="100" x2="230" y2="100" stroke="#10b981" strokeWidth="2.5" strokeDasharray="8 4" />

      <g className="anim-runner">
        {/* Rope Arc */}
        <path
          d="M 105 55 Q 130 5 155 55"
          fill="none"
          stroke="#f59e0b"
          strokeWidth="2.5"
          strokeDasharray="4 2"
        />
        {/* Head */}
        <circle cx="135" cy="28" r="8.5" fill="#f8fafc" stroke="#10b981" strokeWidth="2.5" />
        {/* Torso leaning slightly forward */}
        <line x1="133" y1="37" x2="125" y2="68" stroke="#10b981" strokeWidth="7" strokeLinecap="round" />
        {/* Running Arms */}
        <line x1="130" y1="44" x2="148" y2="56" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
        <line x1="130" y1="44" x2="110" y2="54" stroke="#f59e0b" strokeWidth="4.5" strokeLinecap="round" />
        {/* Striding Legs */}
        <line x1="125" y1="68" x2="145" y2="92" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="125" y1="68" x2="105" y2="88" stroke="#38bdf8" strokeWidth="5.5" strokeLinecap="round" />
      </g>

      <text x="18" y="26" fill="#10b981" fontSize="10" fontWeight="bold">
        1500 متر في 6 - 7 دقائق
      </text>
    </svg>
  );
}
