"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function AdminPage() {
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  // Filters & UI states
  const [activeTab, setActiveTab] = useState<"pending" | "approved">("pending");
  const [semFilter, setSemFilter] = useState<"All" | "Semester 3" | "Semester 4">("All");
  const [toast, setToast] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const router = useRouter();

  useEffect(() => {
    checkAdminAndFetch();
  }, []);

  const showToast = (type: "error" | "success", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const checkAdminAndFetch = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login?next=/admin");
      return;
    }

    const userEmail = session.user.email;

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (
      profile?.role === "admin" ||
      userEmail === "atul114p@gmail.com" ||
      userEmail === "theaevogaming@gmail.com" ||
      userEmail === "searchifyofficial@gmail.com"
    ) {
      setIsAdmin(true);
      fetchAllMaterials();
    } else {
      router.push("/");
    }
  };

  const fetchAllMaterials = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) console.error(error.message);
      else setMaterials(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleApprove = async (id: string, approve: boolean) => {
    const { error } = await supabase
      .from("materials")
      .update({ approved: approve })
      .eq("id", id);

    if (error) {
      showToast("error", "Error updating status: " + error.message);
    } else {
      setMaterials((prev) =>
        prev.map((m) => (m.id === id ? { ...m, approved: approve } : m))
      );
      showToast(
        "success",
        approve ? "Material approved & live! 🎉" : "Moved back to pending."
      );
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this material?")) return;

    const { error } = await supabase.from("materials").delete().eq("id", id);

    if (error) {
      showToast("error", "Error deleting material: " + error.message);
    } else {
      setMaterials((prev) => prev.filter((m) => m.id !== id));
      showToast("success", "Material deleted.");
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#070612] text-purple-300 flex items-center justify-center text-sm">
        Verifying Admin Access...
      </div>
    );
  }

  const pendingCount = materials.filter((m) => !m.approved).length;
  const approvedCount = materials.filter((m) => m.approved).length;
  const sem3Count = materials.filter((m) => m.semester === "Semester 3").length;
  const sem4Count = materials.filter((m) => m.semester === "Semester 4").length;

  const displayedMaterials = materials.filter((item) => {
    const matchesTab = activeTab === "pending" ? !item.approved : item.approved;
    const matchesSem = semFilter === "All" ? true : item.semester === semFilter;
    return matchesTab && matchesSem;
  });

  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 p-5 md:p-10 relative overflow-x-hidden">
      {/* Background Glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-red-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-20 -right-24 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 pb-5 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-red-400 via-purple-400 to-blue-400 bg-clip-text text-transparent">
              Admin Dashboard
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Review, approve, and manage Semester 3 & Semester 4 uploads
            </p>
          </div>
          </div>
        <div className="flex items-center gap-2">
  
  <Link
    href="/?choose=true"
    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700 transition-all"
  >
    ← Back to Home
  </Link>
  <Link
    href="/admin/notifications"
    className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 font-bold text-xs border border-purple-500/40 transition-all"
  >
    🔔 Push Notifications
  </Link>
</div>
        {/*Now! In the Searchify Sem3 & Sem 4 Students, Use all features Login Now.....*/}
        
        {/* Inline Toast Banner */}
        {toast && (
          <div
            className={`mb-5 p-3 rounded-xl text-xs font-semibold border ${
              toast.type === "error"
                ? "bg-red-500/10 text-red-400 border-red-500/30"
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Mini Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
            <p className="text-[11px] text-slate-400 font-semibold">Pending</p>
            <p className="text-2xl font-black text-amber-400 mt-0.5">{pendingCount}</p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
            <p className="text-[11px] text-slate-400 font-semibold">Approved</p>
            <p className="text-2xl font-black text-emerald-400 mt-0.5">{approvedCount}</p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
            <p className="text-[11px] text-slate-400 font-semibold">Semester 3</p>
            <p className="text-2xl font-black text-blue-400 mt-0.5">{sem3Count}</p>
          </div>
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl">
            <p className="text-[11px] text-slate-400 font-semibold">Semester 4</p>
            <p className="text-2xl font-black text-purple-400 mt-0.5">{sem4Count}</p>
          </div>
        </div>

        {/* Controls: Status Tabs + Semester Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => setActiveTab("pending")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "pending"
                  ? "bg-amber-500/20 text-amber-300 border border-amber-500/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Pending ({pendingCount})
            </button>
            <button
              onClick={() => setActiveTab("approved")}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                activeTab === "approved"
                  ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Approved ({approvedCount})
            </button>
          </div>

          <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {(["All", "Semester 3", "Semester 4"] as const).map((sem) => (
              <button
                key={sem}
                onClick={() => setSemFilter(sem)}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                  semFilter === sem
                    ? "bg-purple-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                {sem}
              </button>
            ))}
          </div>
        </div>

        {/* Materials Grid */}
        {loading ? (
          <p className="text-slate-500 text-center py-12 text-sm">Loading materials...</p>
        ) : displayedMaterials.length === 0 ? (
          <div className="text-center py-16 bg-slate-900/50 rounded-2xl border border-slate-800/80">
            <p className="text-slate-400 text-sm">
              No {activeTab} materials found for {semFilter === "All" ? "any semester" : semFilter}.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayedMaterials.map((item) => {
              const isSem4 = item.semester === "Semester 4";

              return (
                <div
                  key={item.id}
                  className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          isSem4
                            ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                            : "bg-blue-500/15 text-blue-300 border-blue-500/30"
                        }`}
                      >
                        {item.semester}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                        {item.subject}
                      </span>
                      {item.is_gtu_prep && (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-red-500/20 text-red-300 border border-red-500/40">
                          🎯 GTU PREP*
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-bold mt-3 text-slate-100">
                      {item.title}
                    </h3>
                    <p className="text-[10px] text-slate-500 mt-1.5">
                      By: {item.uploaded_by || "Student"}
                    </p>
                  </div>

                  <div className="mt-5 pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-blue-400 border border-slate-700"
                    >
                      View PDF
                    </a>

                    <div className="flex gap-1.5">
                      {!item.approved ? (
                        <button
                          onClick={() => handleToggleApprove(item.id, true)}
                          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-all"
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          onClick={() => handleToggleApprove(item.id, false)}
                          className="px-3 py-1.5 rounded-xl bg-amber-600/20 hover:bg-amber-600/30 border border-amber-500/40 text-xs font-bold text-amber-300 transition-all"
                        >
                          Unapprove
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-xs font-bold text-red-400 transition-all"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}