"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const SUBJECTS_BY_SEMESTER: Record<string, string[]> = {
  "Semester 3": [
    "Computer Networking",
    "Mathematics - III",
    "OOPJ",
    "Operating System",
    "DTI",
    "Version Controlling",
  ],
  "Semester 4": [
    "Design and Analysis of Algorithms",
    "Software Engineering",
    "Cryptography and Network Security",
    "Programming with Python",
    "Mobile Application Development",
    "Introduction to UI/UX",
    "Environmental Science and Sustainability",
  ],
};

function UploadForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [semester, setSemester] = useState<"Semester 3" | "Semester 4">("Semester 3");
  const [subject, setSubject] = useState(SUBJECTS_BY_SEMESTER["Semester 3"][0]);
  const [title, setTitle] = useState("");
  const [type, setType] = useState("Material");
  const [isGtuPrep, setIsGtuPrep] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const isSem4 = semester === "Semester 4";

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push(`/login?next=${encodeURIComponent(window.location.pathname + window.location.search)}`);
      }
    });

    // URL query se semester auto-detect karo
    const preSem = searchParams.get("semester");
    if (preSem === "Semester 4") {
      setSemester("Semester 4");
      setSubject(SUBJECTS_BY_SEMESTER["Semester 4"][0]);
      setIsGtuPrep(false);
    }

    // Agar GTU Prep page se aaya hai
    if (searchParams.get("gtu") === "true") {
      setSemester("Semester 3");
      setIsGtuPrep(true);
      setType("GTU IMP");
    }

    const preSubject = searchParams.get("subject");
    if (preSubject) {
      setSubject(preSubject);
    }
  }, [router, searchParams]);

  const handleSemesterChange = (newSem: "Semester 3" | "Semester 4") => {
    setSemester(newSem);
    setSubject(SUBJECTS_BY_SEMESTER[newSem][0]);
    if (newSem === "Semester 4") {
      setIsGtuPrep(false);
    }
    setMessage(null);
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);

    if (!file) {
      setMessage({ type: "error", text: "Please select a PDF file to upload." });
      return;
    }

    setLoading(true);

    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const userEmail = session?.user?.email || "Student";

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}_${Math.random().toString(36).slice(2)}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from("materials")
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("materials")
        .getPublicUrl(fileName);

      const fileUrl = urlData.publicUrl;

      const { error: dbError } = await supabase.from("materials").insert([
        {
          title: `[${type}] ${title.trim()}`,
          subject,
          semester,
          file_url: fileUrl,
          uploaded_by: userEmail,
          approved: false,
          is_gtu_prep: isSem4 ? false : isGtuPrep,
        },
      ]);

      if (dbError) throw dbError;

      setMessage({
        type: "success",
        text: isGtuPrep
          ? "GTU Prep material uploaded! Admin approval ke baad GTU PREP* page par dikhega."
          : `${semester} material uploaded! Admin approval ke baad hub par dikhega.`,
      });

      setTimeout(() => {
        if (isGtuPrep) router.push("/gtu-prep");
        else if (isSem4) router.push("/sem-4");
        else router.push("/sem-3");
      }, 1500);
    } catch (error: any) {
      setMessage({ type: "error", text: "Upload failed: " + error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className={`border p-7 sm:p-8 rounded-3xl w-full max-w-lg shadow-2xl transition-all ${
        isSem4
          ? "bg-[#120D24]/95 border-purple-800/70 shadow-purple-900/30"
          : "bg-slate-900/95 border-slate-800"
      }`}
    >
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800/80">
        <div>
          <h1
            className={`text-2xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r ${
              isSem4 ? "from-purple-400 to-pink-400" : "from-blue-400 to-red-500"
            }`}
          >
            Upload Material
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Contribute verified PDFs for BCA {semester}.
          </p>
        </div>
        <Link
          href={isSem4 ? "/sem-4" : "/sem-3"}
          className="px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all"
        >
          ← Back
        </Link>
      </div>

      {/* Inline Status Banner */}
      {message && (
        <div
          className={`mb-4 p-3 rounded-xl text-xs font-semibold border ${
            message.type === "error"
              ? "bg-red-500/10 text-red-400 border-red-500/30"
              : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
          }`}
        >
          {message.text}
        </div>
      )}

      <form onSubmit={handleUpload} className="space-y-4">
        {/* Semester Switcher Tabs */}
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-2">
            Select Semester
          </label>
          <div className="grid grid-cols-2 gap-2">
            {(["Semester 3", "Semester 4"] as const).map((sem) => {
              const active = semester === sem;
              return (
                <button
                  key={sem}
                  type="button"
                  onClick={() => handleSemesterChange(sem)}
                  className={`py-2.5 rounded-xl text-xs font-bold border transition-all ${
                    active
                      ? sem === "Semester 4"
                        ? "bg-purple-600/30 text-purple-200 border-purple-400"
                        : "bg-blue-600/25 text-blue-300 border-blue-400"
                      : "bg-slate-950/70 text-slate-400 border-slate-800 hover:border-slate-600"
                  }`}
                >
                  {sem}
                </button>
              );
            })}
          </div>
        </div>

        {/* GTU PREP Toggle (Only for Semester 3) */}
        {!isSem4 && (
          <label className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-blue-600/15 to-red-600/15 border border-blue-500/30 cursor-pointer">
            <div>
              <span className="text-xs font-extrabold text-white block">
                🎯 Upload to GTU PREP* Section
              </span>
              <span className="text-[11px] text-slate-400">
                On karne par ye file GTU Exam Prep pages par dikhegi
              </span>
            </div>
            <input
              type="checkbox"
              checked={isGtuPrep}
              onChange={(e) => setIsGtuPrep(e.target.checked)}
              className="w-5 h-5 accent-red-500 cursor-pointer"
            />
          </label>
        )}

        {/* Subject Dropdown (Dynamic per Semester) */}
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-2">
            Subject ({semester})
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-purple-500"
          >
            {SUBJECTS_BY_SEMESTER[semester].map((subj) => (
              <option key={subj} value={subj}>
                {subj}
              </option>
            ))}
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-2">
            Material Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={
              isSem4
                ? "e.g. DAA Unit 1 Sorting Notes"
                : "e.g. GTU Winter 2025 Solved Paper"
            }
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-purple-500"
          />
        </div>

        {/* Type Dropdown */}
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-2">
            Material Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-purple-500"
          >
            <option value="Material">Material (Notes)</option>
            <option value="GTU IMP">GTU IMP Questions 🔥</option>
            <option value="PYQs">PYQs (Previous Year Questions)</option>
            <option value="Assignments">Assignments</option>
            <option value="Practicals">Practicals / Lab Manual</option>
            <option value="Question Banks">Question Banks</option>
            <option value="Syllabus">Syllabus 📚</option>
          </select>
        </div>

        {/* PDF File Upload */}
        <div>
          <label className="block text-[11px] font-bold uppercase text-slate-400 mb-2">
            PDF File
          </label>
          <input
            type="file"
            accept="application/pdf"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className={`w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:text-white cursor-pointer ${
              isSem4
                ? "file:bg-purple-600 hover:file:bg-purple-500"
                : "file:bg-blue-600 hover:file:bg-blue-500"
            }`}
          />
          {file && (
            <p className="text-[11px] text-emerald-400 mt-1.5 font-medium">
              Selected: {file.name} ({(file.size / (1024 * 1024)).toFixed(2)} MB)
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-3.5 px-4 rounded-xl text-white font-bold text-sm shadow-lg transition-all mt-4 disabled:opacity-60 bg-gradient-to-r ${
            isSem4
              ? "from-purple-600 to-fuchsia-600 hover:opacity-95"
              : "from-blue-600 to-red-600 hover:opacity-95"
          }`}
        >
          {loading ? "Uploading to Storage..." : `Submit for ${semester}`}
        </button>
      </form>
    </div>
  );
}

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 p-6 md:p-12 flex items-center justify-center relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="relative z-10 w-full flex justify-center">
        <Suspense fallback={<div className="text-slate-400 text-sm">Loading form...</div>}>
          <UploadForm />
        </Suspense>
      </div>
    </div>
  );
}