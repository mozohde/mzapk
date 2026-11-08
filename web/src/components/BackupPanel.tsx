"use client";

import React, { useRef, useState } from "react";
import { exportBackupJson, importBackupJson } from "@/lib/local-api";

declare global {
  interface Window {
    KetoNative?: { saveBackup: (fileName: string, content: string) => string };
  }
}

export default function BackupPanel() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string>("");

  const handleExport = () => {
    const json = exportBackupJson();
    const stamp = new Date().toISOString().slice(0, 10);
    const fileName = `keto78-backup-${stamp}.json`;
    try {
      if (window.KetoNative) {
        // داخل تطبيق الأندرويد: بيتحفظ في مجلد التنزيلات (Downloads)
        const res = window.KetoNative.saveBackup(fileName, json);
        setMsg(res || "تم حفظ النسخة الاحتياطية في مجلد التنزيلات");
        return;
      }
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      setMsg("تم تجهيز ملف النسخة الاحتياطية");
    } catch {
      setMsg("تعذر حفظ النسخة الاحتياطية");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    const text = await file.text();
    const res = importBackupJson(text);
    setMsg(res.message);
    if (res.ok) setTimeout(() => window.location.reload(), 900);
  };

  return (
    <div className="mx-auto mt-4 max-w-md rounded-2xl border border-slate-800 bg-slate-900/70 p-4 text-right">
      <p className="mb-1 text-sm font-extrabold text-emerald-400">النسخ الاحتياطي لبياناتك</p>
      <p className="mb-3 text-[11px] leading-5 text-slate-400">
        كل بياناتك (الوزن، التمارين، المشتريات، الوصفات) محفوظة على تليفونك نفسه. خد نسخة احتياطية
        من وقت للتاني، خصوصاً قبل ما تمسح بيانات التطبيق أو تغيّر التليفون.
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={handleExport}
          className="flex-1 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-black text-slate-950 active:scale-95"
        >
          حفظ نسخة احتياطية
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex-1 rounded-xl border border-slate-700 bg-slate-800 px-3 py-2.5 text-xs font-bold text-slate-100 active:scale-95"
        >
          استرجاع نسخة
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImport}
        />
      </div>
      {msg && <p className="mt-2 text-[11px] font-bold text-amber-300">{msg}</p>}
    </div>
  );
}
