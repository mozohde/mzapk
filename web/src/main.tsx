import React from "react";
import { createRoot } from "react-dom/client";
import { installLocalApi } from "@/lib/local-api";
import Shell from "./components/Shell";

// لازم يتركب قبل أي طلب بيانات عشان fetch("/api/tracker") يتحول للتخزين المحلي
installLocalApi();

createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <Shell />
  </React.StrictMode>
);

// خدمة الأوفلاين (للنسخة اللي بتتفتح من المتصفح كتطبيق PWA)
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
