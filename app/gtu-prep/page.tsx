"use client";
import Link from "next/link";

const SUBJECTS = [
    {
    slug: "operating-system",
    name: "Operating System",
    code: "OS",
    units: 5,
    tag: "Date: 15 Dec 2026",
    desc: "CPU Scheduling, Deadlocks, Paging, Memory Management",
  },
  {
    slug: "oopj",
    name: "Object Oriented Programming (Java)",
    code: "OOPJ",
    units: 5,
    tag: "Date: 17 Dec 2026",
    desc: "Inheritance, Polymorphism, Exception Handling, Multithreading",
  },
  {
    slug: "computer-networking",
    name: "Computer Networking",
    code: "CN",
    units: 5,
    tag: "Date: 19 Dec 2026",
    desc: "OSI Model, TCP/IP, Subnetting, Routing protocols & GTU IMPs",
  },
  {
    slug: "mathematics-3",
    name: "Mathematics - III",
    code: "MATH-3",
    units: 5,
    tag: "Date: 22 Dec 2026",
    desc: "Probability, Statistics, Curve Fitting & Solved PYQ Numericals",
  },
  {
    slug: "dti",
    name: "Design Thinking & Innovation",
    code: "DTI",
    units: 4,
    tag: "Date: 24 Dec 2026",
    desc: "Empathize, Define, Ideate, Prototype & GTU Short Notes",
  },
];

export default function GtuPrepHub() {
  return (
    <div className="min-h-screen bg-[#E8E0CC] text-stone-800 p-3 sm:p-6 md:p-10 font-serif">
      {/* Notebook Page Container */}
      <div
        className="max-w-4xl mx-auto bg-[#FAF6EB] rounded-r-2xl rounded-l-md shadow-[0_15px_40px_rgba(0,0,0,0.25)] border border-stone-300 relative overflow-hidden"
        style={{
          backgroundImage:
            "repeating-linear-gradient(transparent, transparent 31px, #CBD5E1 31px, #CBD5E1 32px)",
        }}
      >
        {/* Left Spiral Binding Dots */}
        <div className="hidden sm:flex flex-col justify-between py-10 px-2.5 bg-[#EFE8D5] border-r border-stone-300 absolute left-0 top-0 bottom-0 z-20">
          {Array.from({ length: 14 }).map((_, i) => (
            <span
              key={i}
              className="w-3.5 h-3.5 rounded-full bg-stone-700 shadow-inner border border-stone-500"
            />
          ))}
        </div>

        {/* Classic Red Vertical Margin Line */}
        <div className="sm:pl-14 pl-5 pr-5 sm:pr-10 py-8 border-l-2 border-red-400/70 ml-4 sm:ml-10 min-h-screen">
          {/* Top Register Header & Date Box */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-6 border-b-2 border-double border-red-400/60">
            <div>
              <span className="inline-block px-2.5 py-0.5 bg-yellow-200/90 text-red-700 font-bold text-xs uppercase tracking-widest border border-yellow-400/60 -rotate-1">
                GTU Exam • Sem 3
              </span>
              <h1 className="text-3xl sm:text-4xl font-black text-blue-950 mt-2 tracking-tight">
                GTU PREP* <span className="text-red-700 underline decoration-wavy decoration-red-400">Notebook</span>
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 italic mt-1">
                “Handpicked IMPs, unit notes & last-night revision sheets”
              </p>
            </div>

            <div className="flex flex-col items-end gap-2">
              {/* Classic Notebook Date/Page Stamp Box */}
              <div className="border border-red-400/70 bg-[#FAF6EB] px-3 py-1.5 text-[11px] font-mono text-stone-700 rounded">
                <div>SUBJECTS: 06</div>
                <div className="border-t border-red-300 mt-0.5 pt-0.5">INDEX PAGE</div>
              </div>
              <Link
                href="/"
                className="px-3.5 py-1.5 rounded bg-blue-950 hover:bg-blue-900 text-[#FAF6EB] text-xs font-sans font-semibold shadow transition-all"
              >
                ← Back to Searchify
              </Link>
            </div>
          </div>

          {/* Index Table Title */}
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wider text-red-800 bg-[#FAF6EB] px-2">
              📑 Subject Index (Click to Open Copy)
            </h2>
          </div>

          {/* Subject Cards styled as Notebook Index Slips */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SUBJECTS.map((sub, idx) => (
              <Link
                key={sub.slug}
                href={`/gtu-prep/${sub.slug}`}
                className="group bg-[#FFFDF7] hover:bg-yellow-50/90 border border-stone-300 hover:border-blue-800 p-5 rounded-lg shadow-sm hover:shadow-md transition-all flex flex-col justify-between relative"
              >
                {/* Top Tape / Pin Effect */}
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-xs font-bold text-red-700">
                    #{idx + 1} • [{sub.code}]
                  </span>
                  <span className="px-2 py-0.5 text-[10px] font-sans font-bold bg-yellow-200 text-stone-800 rounded-sm">
                    {sub.tag} • {sub.units} Units
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-blue-950 group-hover:text-red-700 transition-colors">
                    {sub.name}
                  </h3>
                  <p className="text-xs text-stone-600 mt-1.5 leading-relaxed font-sans">
                    {sub.desc}
                  </p>
                </div>

                <div className="mt-4 pt-2.5 border-t border-dashed border-stone-300 flex items-center justify-between text-xs font-bold text-blue-900">
                  <span>Open Notes & IMPs</span>
                  <span className="group-hover:translate-x-1 transition-transform">✎ →</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}