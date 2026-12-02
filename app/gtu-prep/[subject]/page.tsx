import Link from "next/link";
import { supabase } from "@/lib/supabase";

const SUBJECT_DATA: Record<
  string,
  {
    title: string;
    code: string;
    dbSubjectMatch: string;
    impTopics: { unit: string; questions: string[] }[];
  }
> = {
  "computer-networking": {
    title: "Computer Networking",
    code: "CN",
    dbSubjectMatch: "Computer Networking",
    impTopics: [
      {
        unit: "Unit 1 & 2: Fundamentals & Physical/Data Link",
        questions: [
          "Compare OSI Reference Model and TCP/IP Protocol Suite with diagram.",
          "Explain Sliding Window Protocol (Go-Back-N vs Selective Repeat).",
          "What is CRC (Cyclic Redundancy Check)? Solve with an example.",
        ],
      },
      {
        unit: "Unit 3 & 4: Network & Transport Layer",
        questions: [
          "Difference between IPv4 and IPv6 header formats.",
          "Explain Distance Vector Routing vs Link State Routing.",
          "Explain TCP 3-Way Handshake and Congestion Control.",
        ],
      },
    ],
  },
  "mathematics-3": {
    title: "Mathematics - III",
    code: "MATH-3",
    dbSubjectMatch: "Mathematics - III",
    impTopics: [
      {
        unit: "Unit 1 & 2: Probability & Distributions",
        questions: [
          "Bayes' Theorem conditional probability word problems.",
          "Binomial, Poisson, and Normal Distribution mean & variance sums.",
        ],
      },
    ],
  },
  oopj: {
    title: "Object Oriented Programming (Java)",
    code: "OOPJ",
    dbSubjectMatch: "OOPJ",
    impTopics: [
      {
        unit: "Core Java & OOP Concepts",
        questions: [
          "Method Overloading vs Method Overriding with Java code.",
          "Difference between Abstract Class and Interface.",
          "Explain try-catch-finally, throw, and throws in Exception Handling.",
        ],
      },
    ],
  },
  "operating-system": {
    title: "Operating System",
    code: "OS",
    dbSubjectMatch: "Operating System",
    impTopics: [
      {
        unit: " Unit 3: Concurrency and Deadlock (25% Weightage — Highest Priority)",
        questions: [
          "What is Deadlock? List the 4 necessary conditions for Deadlock and explain how Deadlock can be prevented and detected.",
          "Explain the Dining Philosophers Problem with an example and provide its solution using Semaphores/Monitors.",
          "Explain the Principles of Concurrency in detail (Race condition, Critical Section, Mutual Exclusion).",
          "Discuss the Readers/Writers Problem and its solution.",
          "Write a short note on Mutual Exclusion (Hardware support, Semaphores, Monitors, and Message Passing).",
          "Explain Deadlock Avoidance using Banker's Algorithm.",
        ],
      },
    {
        unit: "Unit 4: Memory Management and Scheduling (25% Weightage — Highest Priority)",
        questions: [
          "Numerical: CPU Scheduling Algorithms (FCFS, SJF, Priority, Round Robin) — Draw Gantt chart and calculate Average Waiting Time & Average Turnaround Time.",
          "Numerical: Page Replacement Algorithms (FIFO, LRU, Optimal) — Calculate total page faults for a given reference string.",
          "Discuss Paging and Segmentation in detail. Explain Address Translation in a Paging System with a neat diagram.",
          "Explain Memory Partitioning (Fixed vs. Dynamic Partitioning — First Fit, Best Fit, Worst Fit) along with Internal & External Fragmentation.",
          "Define Swapping. What is the need for swapping in an Operating System?",
          "What is Virtual Memory and Page Fault? Explain Demand Paging and TLB (Translation Lookaside Buffer).",
        ],
      },
    {
        unit: "Unit 2: Process and Threads Management (20% Weightage — High Priority)",
        questions: [
          "What is a Process? Explain the 5-State Process Model with a neat state transition diagram.",
          "What is a Thread? Explain the difference between Process and Thread, and explain Types of Threads (User-Level vs. Kernel-Level) with diagrams.",
          "Explain Process Control Block (PCB) in detail with its structure diagram.",
          "What is the need for Execution of the Operating System? Explain OS execution modes.",
        ],
      },
    {
        unit: "Unit 5: I/O and File Management (20% Weightage — High Priority)",
        questions: [
          "What is RAID? Explain RAID structure and all RAID levels (RAID 0 to RAID 6) with diagrams.",
          "Explain File Allocation Methods (Contiguous, Linked, Indexed) with advantages and disadvantages.",
          "What is a Directory Structure? Explain different types of directory structures (Single-level, Two-level, Tree-structured, Acyclic-graph).",
          "Explain Direct Memory Access (DMA) with a block diagram in detail.",
          "Discuss I/O Buffering (Single, Double, Circular) and how the OS manages File I/O operations.",
          "Explain Disk Scheduling Algorithms (FCFS, SSTF, SCAN, C-SCAN) + practice 1 basic numerical.",
        ],
      },
    {
        unit: "Unit 1: Introduction (10% Weightage — Moderate Priority)",
        questions: [
          "Explain the Evolution of Operating Systems (Batch, Multiprogramming, Time-Sharing, Distributed, Real-Time).",
          "What is an Operating System? Explain the objectives and functions of an OS",
          "Give the difference between Traditional UNIX Systems and Modern UNIX Systems.",
          "Write a short note on Fault Tolerance and OS Design Considerations for Multiprocessor & Multicore systems.",
        ],
      },
    ],
  },
  dti: {
    title: "Design Thinking & Innovation",
    code: "DTI",
    dbSubjectMatch: "DTI",
    impTopics: [
      {
        unit: "Design Thinking Phases",
        questions: [
          "Explain all 5 stages of Design Thinking with a real-life example.",
          "What is Empathy Mapping and Persona creation?",
        ],
      },
    ],
  },
};

export default async function SubjectPrepPage({
  params,
}: {
  params: Promise<{ subject: string }>;
}) {
  const { subject } = await params;
  const info = SUBJECT_DATA[subject];

  if (!info) {
    return (
      <div className="min-h-screen bg-[#E8E0CC] text-stone-800 flex flex-col items-center justify-center p-6 font-serif">
        <p className="text-stone-700 mb-4">Subject page not found in register.</p>
        <Link href="/gtu-prep" className="px-4 py-2 rounded bg-blue-950 text-[#FAF6EB] text-xs font-bold">
          ← Back to Index
        </Link>
      </div>
    );
  }

  const { data: materials } = await supabase
    .from("materials")
    .select("*")
    .eq("approved", true)
    .eq("is_gtu_prep", true)
    .ilike("subject", `%${info.dbSubjectMatch}%`)
    .order("created_at", { ascending: false });

  return (
    <div className="min-h-screen bg-[#E8E0CC] text-stone-800 p-3 sm:p-6 md:p-10 font-serif">
      {/* Ruled Notebook Page */}
      <div
        className="max-w-4xl mx-auto bg-[#FAF6EB] rounded-r-2xl rounded-l-md shadow-[0_15px_40px_rgba(0,0,0,0.25)] border border-stone-300 relative overflow-hidden"
        style={{
          backgroundImage:
            "repeating-linear-gradient(transparent, transparent 31px, #CBD5E1 31px, #CBD5E1 32px)",
        }}
      >
        {/* Left Spiral Rings */}
        <div className="hidden sm:flex flex-col justify-between py-10 px-2.5 bg-[#EFE8D5] border-r border-stone-300 absolute left-0 top-0 bottom-0 z-20">
          {Array.from({ length: 16 }).map((_, i) => (
            <span
              key={i}
              className="w-3.5 h-3.5 rounded-full bg-stone-700 shadow-inner border border-stone-500"
            />
          ))}
        </div>

        {/* Red Vertical Margin Line */}
        <div className="sm:pl-14 pl-5 pr-5 sm:pr-10 py-8 border-l-2 border-red-400/70 ml-4 sm:ml-10 min-h-screen">
          {/* Header */}
          <div className="flex flex-wrap items-start justify-between gap-4 pb-5 mb-8 border-b-2 border-double border-red-400/60">
            <div>
              <Link
                href="/gtu-prep"
                className="text-xs font-sans font-bold text-red-700 hover:underline"
              >
                ← Back to Subject Index
              </Link>
              <div className="flex items-center gap-2.5 mt-2">
                <span className="px-2 py-0.5 text-xs font-mono font-bold bg-yellow-200 text-red-800 border border-yellow-400">
                  {info.code}
                </span>
                <h1 className="text-2xl sm:text-3xl font-black text-blue-950">
                  {info.title}
                </h1>
              </div>
              <p className="text-xs text-stone-600 italic mt-1">
                GTU Exam IMP Questions & Attached Reference Sheets
              </p>
            </div>

            <div className="border border-red-400/70 bg-[#FAF6EB] px-3 py-1.5 text-[11px] font-mono text-stone-700 rounded">
              <div>SEM: BCA-03</div>
              <div className="border-t border-red-300 mt-0.5 pt-0.5">EXAM NOTES</div>
            </div>
          </div>

          {/* Section 1: Handwritten-style IMP Questions */}
          <div className="mb-10">
            <h2 className="inline-block px-3 py-1 bg-yellow-200/90 text-red-800 font-bold text-xs uppercase tracking-wider border border-yellow-400/70 mb-5">
              ★ Most IMP GTU Questions (Must Revise)
            </h2>

            <div className="space-y-6">
              {info.impTopics.map((topic, i) => (
                <div
                  key={i}
                  className="bg-[#FFFDF7]/95 border border-stone-300 p-5 rounded-lg shadow-sm"
                >
                  <h3 className="text-base font-bold text-blue-900 underline decoration-red-400/60 mb-3">
                    {topic.unit}
                  </h3>
                  <ul className="space-y-3 text-sm text-stone-800">
                    {topic.questions.map((q, idx) => (
                      <li key={idx} className="flex items-start gap-3 leading-relaxed">
                        <span className="font-mono text-xs font-bold text-red-700 mt-1 shrink-0">
                          Q.{idx + 1}
                        </span>
                        <span className="text-blue-950 font-medium">{q}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          {/* Section 2: Attached GTU PDFs / PYQs */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <h2 className="inline-block px-3 py-1 bg-blue-950 text-[#FAF6EB] font-sans font-bold text-xs uppercase tracking-wider rounded-sm">
                📎 Attached GTU PDFs & PYQs ({materials?.length || 0})
              </h2>
              <Link
                href={`/upload?gtu=true&subject=${encodeURIComponent(info.dbSubjectMatch)}`}
                className="px-3.5 py-1.5 rounded bg-red-700 hover:bg-red-800 text-[#FAF6EB] text-xs font-sans font-bold shadow transition-all"
              >
                + Attach GTU PDF
              </Link>
            </div>

            {!materials || materials.length === 0 ? (
              <div className="bg-[#FFFDF7] border border-dashed border-stone-400 p-6 rounded-lg text-center text-xs text-stone-600 italic">
                Abhi is subject ki copy mein koi PDF attach nahi hai.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {materials.map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#FFFDF7] border border-stone-300 hover:border-blue-900 p-4 rounded-lg flex items-center justify-between shadow-sm transition-all"
                  >
                    <div>
                      <h3 className="text-sm font-bold text-blue-950">{item.title}</h3>
                      <p className="text-[11px] text-stone-500 font-sans mt-0.5">
                        Uploaded by: {item.uploaded_by || "Student"}
                      </p>
                    </div>
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded bg-blue-950 hover:bg-blue-900 text-xs font-sans font-bold text-[#FAF6EB] shrink-0 transition-all"
                    >
                      Read PDF
                    </a>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}