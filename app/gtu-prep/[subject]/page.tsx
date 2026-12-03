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
      unit: "Unit 3: Data Link Layer & MAC Sublayer (30% Weightage — Highest)",
      questions: [
        "ALOHA Protocol: Explain Pure ALOHA and Slotted ALOHA in detail along with their working principles and channel utilization efficiency (Asked in both W2025 & S2026).",
        "Sliding Window & ARQ Protocols: Explain and compare Stop-and-Wait, Go-Back-N, and Selective Repeat protocols in terms of working, efficiency, and retransmission (Asked in both W2025 & S2026).",
        "CSMA Protocols: Explain Carrier Sense Multiple Access protocols in detail (1-persistent, non-persistent, p-persistent, CSMA/CD, CSMA/CA).",
        "Wireless LAN Problems: What are the Hidden Station and Exposed Station problems in wireless networks? Explain their solutions (RTS/CTS).",
        "Data Link Layer Functions & Error Detection: List the functions of the Data Link Layer and explain Error Detection techniques (Parity, Checksum, and CRC with a worked example).",
        "IEEE 802.11 & Bluetooth: Write short notes on IEEE 802.11 Architecture / Frame Structure and Bluetooth Architecture.",
      ],
    },
    {
      unit: "Unit 4: Network Layer & Transport Layer (30% Weightage — Highest)",
      questions: [
        "Link State Routing Algorithm: Explain the Link State Routing algorithm in detail with a neat diagram (Asked in both W2025 & S2026).",
        "IPv4 Classful Addressing: Explain IPv4 Classful Addressing (Classes A, B, C, D, and E) with bit structure, address ranges, and Network/Host ID splits (Asked in both W2025 & S2026).",
        "Shortest Path Algorithm (Dijkstra's): Explain the Shortest Path Algorithm in detail and demonstrate how it finds the shortest path using a neat diagram.",
        "Distance Vector Routing & Count-to-Infinity: How is the distance vector table built for each router in Distance Vector Routing? Explain the Count-to-Infinity problem.",
        "Congestion Control Approaches: Define Congestion Control and explain its approaches in brief (Open-loop vs. Closed-loop, Choke packets, Load shedding, RED).",
        "Transport Layer Functions & Connection Management: Explain the functions of the Transport Layer and describe TCP Connection Establishment and Release (3-way handshake).",
      ],
    },
    {
      unit: "Unit 2: Physical Layer (15% Weightage)",
      questions: [
        "Guided Transmission Media & Fiber Optics: List and explain Guided Transmission Media (Twisted Pair, Coaxial Cable) and explain the structure and working principle of Fiber Optic Cable with a diagram.",
        "Multiplexing & Switching: Differentiate between TDM and FDM, and explain Switching along with its types (Circuit, Packet, and Message Switching).",
        "Wireless Transmission & EM Spectrum: Explain Radio and Microwave transmission with their uses, and draw the Electromagnetic Spectrum with an explanation.",
        "PSTN: Explain the Public Switched Telephone Network (PSTN) in detail.",
      ],
    },
    {
      unit: "Unit 5: Application Layer (15% Weightage)",
      questions: [
        "Domain Name System (DNS): What is DNS? Explain how it works and describe the hierarchy of DNS servers with a diagram (Asked in both W2025 & S2026).",
        "WWW & HTTP vs. HTTPS: Explain the World Wide Web (WWW) architecture in detail and differentiate between HTTP and HTTPS.",
        "Electronic Mail: What is E-mail? Explain E-mail architecture (User Agent, MTA) and types of E-mail formats (RFC 5322, MIME).",
      ],
    },
    {
      unit: "Unit 1: Introduction & Reference Models (10% Weightage — Mandatory Q.1)",
      questions: [
        "OSI Reference Model: Explain the OSI Reference Model in detail and describe the functions of all 7 layers with a neat diagram (Fixed Q.1(b) in both W2025 & S2026).",
        "Computer Network & Its Categories: Define a Computer Network and explain its categories/types (PAN, LAN, MAN, WAN, Internetworks) in detail (Fixed Q.1(a) in both W2025 & S2026).",
        "Connection-Oriented vs. Connectionless Services & TCP/IP Model: Differentiate between Connection-Oriented and Connectionless services with suitable examples, and review the TCP/IP Reference Model.",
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
      unit: "Unit 1: Linear Algebra for AI (Official: 20% | Actual Trend: ~28–35 Marks)",
      questions: [
        "7-Mark Numerical: Find the eigenvalues and eigenvectors of a 2x2 matrix (e.g., A = [[1, 2], [5, 4]] or A = [[2, -1], [-1, 2]]).",
        "7-Mark Numerical: Find the inverse and transpose of a 2x2 matrix (e.g., [[1, 2], [3, 4]]).",
        "7-Mark Numerical: Solve a system of two linear equations using Cramer's rule (e.g., 2x - 3y = 15 and x + 5y = -18).",
        "7-Mark Numerical: Perform matrix operations (2A + 5B, (B + A)^T, A - B) on given 3x3 matrices.",
        "7-Mark Theory: Explain Singular Value Decomposition (SVD) with a suitable example.",
        "1-Mark Short: Define Vector, Identity/Unit matrix, and Diagonal matrix; write the full form of SVD.",
      ],
    },
    {
      unit: "Unit 2: Probability and Statistics (Official: 20% | Actual Trend: ~28–35 Marks)",
      questions: [
        "7-Mark Numerical (Bayes' Theorem): Bag I has 4 white & 6 black balls; Bag II has 4 white & 3 black balls. One ball drawn at random is black — find the probability it came from Bag I.",
        "7-Mark Numerical (Conditional Probability): Given P(A) = 3/10, P(B) = 1/2, and P(B|A) = 2/5, find P(A ∩ B), P(A|B), and P(A ∪ B).",
        "7-Mark Numerical (Dice Probability): Two dice are tossed; find probability of even sum, sum less than 5, prime sum, sum at least 7, at least one 3, even doublet, or product equal to 6.",
        "7-Mark Numerical (Statistics): Calculate mean, variance, and standard deviation for ungrouped data (e.g., {5, 7, 9, 11, 13}) and grouped frequency tables (X and f(x)).",
        "7-Mark Numerical (Law of Large Numbers): A fair six-sided die is rolled repeatedly; determine and explain the expected average value as rolls increase.",
        "7-Mark Theory: Discuss Bayes' Theorem with formula and proof/steps; differentiate between discrete and continuous probability distribution functions.",
        "1-Mark Short: State Law of Large Numbers, define independent events, and verify True/False: If X and Y are independent, then E(XY) = E(X)E(Y).",
      ],
    },
    {
      unit: "Unit 4: Discrete Mathematics and Logic (Official: 20% | Actual Trend: ~21–28 Marks)",
      questions: [
        "7-Mark Numerical (Truth Tables): Construct truth tables for compound propositions: (p ∨ ¬q) → (p ∧ q), ((p → q) → r) → s, and (p ∧ (¬q ∨ ¬r)) ⇒ (p ⇒ ¬q).",
        "7-Mark Numerical (Set Laws & Roster Form): Verify set identities like P ∪ (Q ∩ R) = (P ∪ Q) ∩ (P ∪ R) and convert set-builder notation into roster form.",
        "7-Mark Numerical (Relations Operations): Given relations R1 and R2, find R1 ∪ R2, R1 ∩ R2, R1 - R2, and R2 - R1.",
        "7-Mark Numerical (Relation Matrix & Graph): For a relation R = {a ≤ b} on sets A and B, find its directed graph, relation matrix, and inverse relation R⁻¹.",
        "7-Mark Theory: Discuss the rules of inference for propositional logic with examples; explain reflexive and symmetric properties of a relation.",
        "1-Mark Short: Find the power set of a 3-element set (e.g., A = {1, 2, 9}); define Universal set and n-ary relations.",
      ],
    },
    {
      unit: "Unit 3: Calculus and Optimization (Official: 20% | Actual Trend: ~14–21 Marks)",
      questions: [
        "7-Mark Theory: Discuss Gradient Descent in brief (algorithm, learning rate, and role in minimizing cost functions).",
        "7-Mark Theory: Define and discuss Convex Functions in detail with geometric interpretation.",
        "7-Mark Theory: Discuss the characteristics and applications of Lagrange Multipliers in constrained optimization.",
        "7-Mark Numerical: Find the derivative of polynomial functions (e.g., d/dx (x^6 + x^3 + 2)).",
        "7-Mark Numerical: Evaluate roots of a quadratic equation using the quadratic formula (e.g., 2x^2 - 4x - 6 = 0) and solve logarithmic equations (e.g., log₃(x) = log₃(4) + log₃(7)).",
        "1-Mark Short: What is an optimization problem?",
      ],
    },
    {
      unit: "Unit 5: Applications and Case Studies (Official: 20% | Actual Trend: ~7–14 Marks)",
      questions: [
        "7-Mark Theory: Discuss the applications of mathematics (Linear Algebra, Probability, Calculus, Logic) in Artificial Intelligence.",
        "7-Mark Theory: \"For probabilistic models, it is mathematically convenient to use {0, 1} as a binary representation.\" Discuss with a suitable example (Bernoulli trials / binary classification).",
        "7-Mark Theory: Explain how optimization techniques like gradient descent are used in training neural networks.",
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
      unit: "Unit 5: Exception Handling, Multithreading & File I/O (25% Weightage — Guaranteed Q.5)",
      questions: [
        "Explain Thread Life Cycle with a neat diagram (New, Runnable, Running, Blocked/Waiting, Terminated) — Asked in both W2025 & S2026.",
        "Explain two ways to create a Thread (extending Thread class vs. implementing Runnable interface) with code.",
        "Discuss Thread Synchronization (synchronized keyword), Thread Priority, and Inter-Thread Communication (wait(), notify(), notifyAll()).",
        "What is Exception Handling? Explain try, catch, finally, throw, and throws keywords with an example + Checked vs. Unchecked Exceptions.",
        "Write a program to create a User-Defined (Custom) Exception (e.g., DivideByZero or InsufficientFundsException).",
        "Explain File Handling using Java I/O Classes & Stream Class Hierarchy (Byte Stream vs. Character Stream; reading/writing a text file).",
      ],
    },
    {
      unit: "Unit 4: Inheritance, Packages & Interfaces (25% Weightage — High Priority)",
      questions: [
        "Explain Inheritance and its types (Single, Multilevel, Hierarchical) with a complete Java program + role of super keyword.",
        "Explain Method Overriding with an example + Difference between Compile-Time Polymorphism (Overloading) and Runtime Polymorphism (Overriding / Dynamic Method Dispatch).",
        "What is an Interface? Explain how to define and implement an interface, use of extends in interfaces, and how Java achieves Multiple Inheritance using Interfaces.",
        "What is an Abstract Class? Explain with an example + Difference between Abstract Class and Interface.",
        "What is a Package? Explain steps to create and import a user-defined package + Access Control Modifiers (public, private, protected, default visibility table).",
      ],
    },
    {
      unit: "Unit 3: Object-Oriented Programming Concepts (20% Weightage)",
      questions: [
        "What is a Constructor? Explain its types (Default, Parameterized, and Copy Constructor) with a Java program.",
        "Explain Method Overloading with an example program (Compile-time polymorphism).",
        "Explain the usage of keywords: static (variable, method, block), final (variable, method, class), and this (referring to current object, resolving variable shadowing).",
        "What is a Class and Object? Explain how to create objects and how Java achieves Encapsulation.",
      ],
    },
    {
      unit: "Unit 2: Building Blocks of the Language (20% Weightage)",
      questions: [
        "Explain Type Conversion (Implicit) and Type Casting (Explicit) with examples.",
        "Explain Operators in Java in detail (Arithmetic, Bitwise, Relational, Logical, Ternary/Conditional).",
        "Discuss Jump Statements (break, continue, return) and their usage with examples.",
        "Differentiate between String and StringBuffer classes + common String methods (length(), charAt(), substring(), equals(), concat()).",
        "Explain Arrays and Types of Arrays (1D and 2D arrays) + Wrapper Classes and Garbage Collection (finalize() / automatic memory management).",
      ],
    },
    {
      unit: "Unit 1: Introduction to Java (10% Weightage)",
      questions: [
        "Explain the features of Java (Platform Independent, Object-Oriented, Robust, Secure, Multithreaded, Portable) — Asked in both W2025 & S2026.",
        "Explain JVM (Java Virtual Machine) architecture and Bytecode in detail (how Java achieves platform independence).",
        "Compare Procedure-Oriented Programming (POP) vs. Object-Oriented Programming (OOP) (4–6 key differences in tabular form).",
        "Explain the basic structure of a Java program with a simple \"Hello World\" example.",
        "1-Mark Quick Definitions: Full form of JDK, JRE, JVM; role of Object class (superclass of all classes); separators in Java.",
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
      unit: "Unit 5: Prototyping and Testing [Weightage: 25%]",
      questions: [
        "How is user feedback gathered and utilized during the testing stage of a Design Thinking project? (Asked in W2025 & S2026)",
        "Explain \"Know your failure\" in detail. How does failure contribute to learning and improvement in the Design Thinking process? (Asked in W2025 & S2026)",
        "How does prototyping contribute to problem-solving and innovation in Design Thinking? Explain its types (Low-fidelity vs. High-fidelity). (Asked in S2026)",
        "Describe a case study where iterative prototyping and Design Thinking significantly improved a product or service. (Asked in W2025 & S2026)",
        "Explain concept sketching in detail with its role in early prototyping. (Asked in W2025)",
        "How to \"Know your product\" in detail during the prototyping and testing phase? (Asked in W2025)",
      ],
    },
    {
      unit: "Unit 1: Introduction to Design Thinking [Weightage: 20%]",
      questions: [
        "What is Design Thinking? Explain its key attributes in detail. (Asked in W2025)",
        "Explain in detail the four main principles of Design Thinking. Support your answer with suitable examples. (Asked in S2026)",
        "Explain the models of Design Thinking in detail (Stanford d.school 5-Stage Model and Double Diamond Model). (Asked in W2025)",
        "Explain the origin and evolution of Design Thinking. (Asked in W2025)",
        "How is Design Thinking used in business innovation? How do leading companies like IDEO or Apple use Design Thinking to drive user-centered innovation? (Asked in S2026)",
        "Explain how Design Thinking has been applied to improve healthcare services and the public sector with suitable examples. (Asked in S2026)",
      ],
    },
    {
      unit: "Unit 2: Empathy and User Research [Weightage: 20%]",
      questions: [
        "What is a persona in Design Thinking? List and explain the steps to create a user persona in detail. (Asked in W2025 & S2026)",
        "What is observation? Explain its different types with suitable examples. (Asked in W2025)",
        "Why is empathy considered the foundation of Design Thinking? Explain how to \"Know your user\" using empathy mapping and user interviews. (Asked in W2025 & S2026)",
        "Explain role playing in detail as an empathy and user research technique. (Asked in W2025)",
        "How can digital tools be used to support empathy research, customer journey mapping, and prototyping in Design Thinking? (Asked in S2026)",
      ],
    },
    {
      unit: "Unit 4: Ideation Techniques [Weightage: 20%]",
      questions: [
        "What is the Six Thinking Hats technique? Explain all six hats and how they improve collaboration and decision-making in teams. (Asked in W2025 & S2026)",
        "What is brainstorming? Explain its rules and how group brainstorming encourages idea development. (Asked in W2025 & S2026)",
        "Explain mind mapping in detail with an illustrative diagram. (Asked in W2025)",
        "Explain the difference between divergent and convergent thinking. Support your answer with suitable examples. (Asked in S2026)",
        "What is lateral thinking? Explain how it helps in \"Knowing your solutions\" during ideation. (From Syllabus)",
      ],
    },
    {
      unit: "Unit 3: Defining Problems [Weightage: 15%]",
      questions: [
        "Explain \"Know your problem\" in detail. How do you identify and reframe the core problem in Design Thinking? (Asked in W2025)",
        "What is a Point-of-View (POV) statement in Design Thinking? Explain how it is constructed (User + Need + Insight) and describe its importance in the design process. (Asked in S2026)",
        "Explain How Might We (HMW) questions in \"Know your problem\" with suitable examples. (Asked in W2025)",
        "Explain the difference between facts, observations, and insights. Support your answer with suitable examples.",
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