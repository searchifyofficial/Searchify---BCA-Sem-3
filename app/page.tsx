"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SemesterGatewayPage() {
  const router = useRouter();
  const [stage, setStage] = useState(0);
  const [checkingPref, setCheckingPref] = useState(true);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const isManualChoose = params.get("choose") === "true";

      if (!isManualChoose) {
        const defaultSem = localStorage.getItem("searchify_default_sem");
        if (defaultSem === "sem-3") {
          router.replace("/sem-3?focus=true");
          return;
        }
        if (defaultSem === "sem-4") {
          router.replace("/sem-4?focus=true");
          return;
        }
      }
    } catch {}

    setCheckingPref(false);
  }, [router]);

  useEffect(() => {
    if (checkingPref) return;

    const t1 = setTimeout(() => setStage(1), 100);
    const t2 = setTimeout(() => setStage(2), 1300);
    const t3 = setTimeout(() => setStage(3), 1900);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [checkingPref]);

  if (checkingPref) {
    return <div className="min-h-screen bg-[#070612]" />;
  }

  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Ambient Glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/25 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-2xl w-full text-center relative z-10 flex flex-col items-center">
        {/* Step 1 & 2: Animated "Welcome, BCA Students" */}
        <div
          className={`transition-all duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            stage === 0
              ? "opacity-0 scale-90 translate-y-24"
              : stage === 1
              ? "opacity-100 scale-105 translate-y-24"
              : "opacity-100 scale-90 translate-y-0 mb-4"
          }`}
        >
          <span className="inline-block px-3.5 py-1 rounded-full text-[11px] font-bold tracking-widest uppercase bg-slate-900/90 border border-purple-500/30 text-purple-300 mb-3 shadow-lg">
            Searchify Hub • BCA
          </span>
          <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
            Welcome,{" "}
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              BCA Students
            </span>
          </h1>
        </div>

        {/* Step 3: "Select Your Semester" */}
        <div
          className={`transition-all duration-700 ease-out ${
            stage >= 3
              ? "opacity-100 translate-y-0"
              : "opacity-0 translate-y-6 pointer-events-none"
          }`}
        >
          <h2 className="text-lg sm:text-xl font-bold text-slate-300 mt-2">
            Select Your Semester
          </h2>
        </div>

        {/* Step 3: Minimal One-Line Sliding Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-8 w-full overflow-hidden sm:overflow-visible py-2">
          {/* Semester 3 Card — RIGHT se slide-in */}
          <div
            className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] delay-100 ${
              stage >= 3
                ? "opacity-100 translate-x-0"
                : "opacity-0 translate-x-24 pointer-events-none"
            }`}
          >
            <Link
              href="/sem-3?focus=true"
              className="block w-full py-5 px-6 rounded-2xl bg-[#110D24]/90 border border-purple-900/60 hover:border-purple-400/80 text-xl font-extrabold text-white hover:text-purple-300 text-center shadow-[0_0_25px_rgba(168,85,247,0.12)] transition-all"
            >
              Semester 3
            </Link>
          </div>

          {/* Semester 4 Card — LEFT se slide-in */}
          <div
            className={`transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              stage >= 3
                ? "opacity-100 translate-x-0"
                : "opacity-0 -translate-x-24 pointer-events-none"
            }`}
          >
            <Link
              href="/sem-4?focus=true"
              className="block w-full py-5 px-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-blue-500/70 text-xl font-extrabold text-white hover:text-blue-400 text-center shadow-xl transition-all"
            >
              Semester 4
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}