"use client";
import { useState, useEffect } from "react";

export default function ExamCountdown({
  targetDate = "2027-05-19T10:30:00+05:30",
  label = "Sem 4 GTU Exam • 19/05/2027",
}: {
  targetDate?: string;
  label?: string;
}) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    done: boolean;
  } | null>(null);

  useEffect(() => {
    const calculate = () => {
      const now = new Date().getTime();
      const target = new Date(targetDate).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, done: true });
        return;
      }

      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / (1000 * 60)) % 60),
        seconds: Math.floor((diff / 1000) % 60),
        done: false,
      });
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [targetDate]);

  if (!timeLeft) return null;

  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <div className="mb-5 px-4 py-3 rounded-2xl bg-[#140E2B]/90 border border-purple-500/35 shadow-lg flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs font-bold text-purple-200">{label}</span>
      </div>

      {timeLeft.done ? (
        <span className="text-xs font-extrabold text-emerald-400">
          All the best for your exams! 🚀
        </span>
      ) : (
        <div className="flex items-center gap-2 font-mono text-xs sm:text-sm font-black">
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-purple-500/20 text-white">
            {timeLeft.days}
            <span className="text-[10px] font-semibold text-purple-300 ml-1">d</span>
          </div>
          <span className="text-purple-400">:</span>
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-purple-500/20 text-white">
            {pad(timeLeft.hours)}
            <span className="text-[10px] font-semibold text-purple-300 ml-1">h</span>
          </div>
          <span className="text-purple-400">:</span>
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-purple-500/20 text-white">
            {pad(timeLeft.minutes)}
            <span className="text-[10px] font-semibold text-purple-300 ml-1">m</span>
          </div>
          <span className="text-purple-400">:</span>
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/80 border border-purple-500/20 text-pink-300">
            {pad(timeLeft.seconds)}
            <span className="text-[10px] font-semibold text-pink-400 ml-1">s</span>
          </div>
        </div>
      )}
    </div>
  );
}