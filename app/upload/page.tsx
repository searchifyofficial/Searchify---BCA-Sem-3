"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabase } from "@/lib/supabase";

function UploadForm() {
  const searchParams = useSearchParams();
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Computer Networking");
  const [type, setType] = useState("Material");
  const [isGtuPrep, setIsGtuPrep] = useState(false);
  const [semester] = useState("Semester 3");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        alert("Please login first to upload materials!");
        router.push("/login");
      }
    });

    // Agar GTU Prep page ke "+ Upload GTU File" button se aaya hai
    if (searchParams.get("gtu") === "true") {
      setIsGtuPrep(true);
      setType("GTU IMP");
    }
    const preSubject = searchParams.get("subject");
    if (preSubject) {
      setSubject(preSubject);
    }
  }, [router, searchParams]);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a PDF file to upload.");
      return;
    }

    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const userEmail = session?.user?.email || "Student";

      const fileExt = file.name.split(".").pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("materials")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("materials")
        .getPublicUrl(filePath);

      const fileUrl = urlData.publicUrl;

      const { error: dbError } = await supabase.from("materials").insert([
        {
          title: `[${type}] ${title}`,
          subject,
          semester,
          file_url: fileUrl,
          uploaded_by: userEmail,
          approved: false,
          is_gtu_prep: isGtuPrep, // Alag se GTU Prep ke liye save hoga
        },
      ]);

      if (dbError) throw dbError;

      alert(
        isGtuPrep
          ? "GTU Prep material uploaded! Admin approval ke baad GTU PREP* page par dikhega."
          : "Material uploaded successfully! It will appear on home after admin approval."
      );
      router.push(isGtuPrep ? "/gtu-prep" : "/");
    } catch (error: any) {
      alert("Upload failed: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 p-8 rounded-2xl w-full max-w-lg shadow-2xl">
      <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
        <div>
          <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-400 to-red-500 bg-clip-text text-transparent">
            Upload Study Material
          </h1>
          <p className="text-slate-400 text-xs mt-1">
            Contribute resources for BCA Semester 3 students.
          </p>
        </div>
        <a
          href="/"
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs border border-slate-700 transition-all"
        >
          ← Home
        </a>
      </div>

      <form onSubmit={handleUpload} className="space-y-4">
        {/* GTU PREP Toggle Box */}
        <label className="flex items-center justify-between p-3.5 rounded-xl bg-gradient-to-r from-blue-600/15 to-red-600/15 border border-blue-500/30 cursor-pointer">
          <div>
            <span className="text-xs font-extrabold text-white block">
              🎯 Upload to GTU PREP* Section
            </span>
            <span className="text-[11px] text-slate-400">
              On karne par ye file alag se GTU Exam Prep pages par dikhegi
            </span>
          </div>
          <input
            type="checkbox"
            checked={isGtuPrep}
            onChange={(e) => setIsGtuPrep(e.target.checked)}
            className="w-5 h-5 accent-red-500 cursor-pointer"
          />
        </label>

        {/* Subject Dropdown */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">
            Subject
          </label>
          <select
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="Computer Networking">Computer Networking</option>
            <option value="Mathematics - III">Mathematics - III</option>
            <option value="OOPJ">OOPJ (Java)</option>
            <option value="Operating System">Operating System</option>
            <option value="DTI">DTI (Design Thinking & Innovation)</option>
            <option value="Version Controlling">Version Controlling</option>
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">
            Material Title
          </label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. GTU Winter 2025 Solved Paper"
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Type Dropdown */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">
            Material Type
          </label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
          >
            <option value="Material">Material (Notes)</option>
            <option value="GTU IMP">GTU IMP Questions 🔥</option>
            <option value="PYQs">PYQs (Previous Year Questions)</option>
            <option value="Assignments">Assignments</option>
            <option value="Question Banks">Question Banks</option>
            <option value="Syllabus">Syllabus 📚</option>
          </select>
        </div>

        {/* Semester */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">
            Semester
          </label>
          <input
            type="text"
            disabled
            value={semester}
            className="w-full px-4 py-3 rounded-xl bg-slate-950/50 border border-slate-800 text-slate-400 text-sm cursor-not-allowed"
          />
        </div>

        {/* PDF File Upload */}
        <div>
          <label className="block text-xs font-semibold uppercase text-slate-400 mb-2">
            PDF File
          </label>
          <input
            type="file"
            accept="application/pdf"
            required
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="w-full text-xs text-slate-400 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-600 file:text-white hover:file:bg-blue-500 cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 text-white font-semibold text-sm shadow-lg transition-all mt-4"
        >
          {loading ? "Uploading to Storage..." : "Submit for Approval"}
        </button>
      </form>
    </div>
  );
}

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-12 flex items-center justify-center">
      <Suspense fallback={<div className="text-slate-400 text-sm">Loading form...</div>}>
        <UploadForm />
      </Suspense>
    </div>
  );
}