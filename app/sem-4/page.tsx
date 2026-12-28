"use client";
import { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import NotificationBell from "@/components/NotificationBell";

const SEM4_SUBJECTS = [
  "All",
  "Design and Analysis of Algorithms",
  "Software Engineering",
  "Cryptography and Network Security",
  "Programming with Python",
  "Mobile Application Development",
  "Introduction to UI/UX",
  "Environmental Science and Sustainability",
];

const CATEGORIES = ["All", "Saved", "Notes", "PYQs", "Assignments", "Practicals"];

// Apni exam date yahan update kar sakte ho
const EXAM_TARGET_DATE = new Date("2027-04-20T10:00:00");

function Sem4Content() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("All");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [daysLeft, setDaysLeft] = useState<number | null>(null);

  // Page khulte hi search bar auto-focus karo
  useEffect(() => {
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, [searchParams]);

  // User session & Admin check
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user || null;
      setUser(currentUser);
      if (currentUser) checkAdminRole(currentUser);
    });
  }, []);

  const checkAdminRole = async (currentUser: any) => {
    if (
      currentUser.email === "theaevogaming@gmail.com" ||
      currentUser.email === "searchifyofficial@gmail.com"
    ) {
      setIsAdmin(true);
      return;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", currentUser.id)
      .single();

    if (profile?.role === "admin") setIsAdmin(true);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setIsSidebarOpen(false);
    router.refresh();
  };

  // Saved bookmarks load karo (localStorage)
  useEffect(() => {
    try {
      const stored = localStorage.getItem("searchify_sem4_saved");
      if (stored) setSavedIds(JSON.parse(stored));
    } catch {}
  }, []);

  // Exam countdown calculate karo
  useEffect(() => {
    const diff = EXAM_TARGET_DATE.getTime() - Date.now();
    if (diff > 0) {
      setDaysLeft(Math.ceil(diff / (1000 * 60 * 60 * 24)));
    }
  }, []);

  // Scroll listener "Back to Top" ke liye
  useEffect(() => {
    const handleScroll = () => setShowScrollTop(window.scrollY > 300);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Supabase se sirf Semester 4 ki approved files lao
  useEffect(() => {
    fetchSem4Materials();
  }, []);

  const fetchSem4Materials = async () => {
    try {
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .eq("approved", true)
        .eq("semester", "Semester 4")
        .order("created_at", { ascending: false });

      if (error) console.error("Error fetching Sem 4 materials:", error.message);
      else setMaterials(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const toggleSave = (id: string) => {
    setSavedIds((prev) => {
      const updated = prev.includes(id)
        ? prev.filter((item) => item !== id)
        : [...prev, id];
      try {
        localStorage.setItem("searchify_sem4_saved", JSON.stringify(updated));
      } catch {}
      return updated;
    });
  };

  const isRecentlyAdded = (createdAt?: string) => {
    if (!createdAt) return false;
    const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;
    return Date.now() - new Date(createdAt).getTime() < sevenDaysMs;
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    searchInputRef.current?.focus();
  };

  const handleDownload = async (fileUrl: string, fileName: string) => {
    try {
      const response = await fetch(fileUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = blobUrl;
      link.download = fileName || "document.pdf";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(fileUrl, "_blank");
    }
  };

  const filteredMaterials = materials.filter((item) => {
    if (
      selectedSubject !== "All" &&
      item.subject?.toLowerCase() !== selectedSubject.toLowerCase()
    ) {
      return false;
    }

    if (selectedCategory === "Saved") {
      if (!savedIds.includes(String(item.id))) return false;
    } else if (selectedCategory !== "All") {
      const haystack = `${item.title} ${item.category || ""}`.toLowerCase();
      const keyword = selectedCategory.toLowerCase().slice(0, -1);
      if (!haystack.includes(keyword)) return false;
    }

    if (searchQuery.trim()) {
      const words = searchQuery.toLowerCase().trim().split(/\s+/);
      const text = `${item.title} ${item.subject} ${item.uploaded_by || ""}`.toLowerCase();
      return words.every((w) => text.includes(w));
    }

    return true;
  });

  return (
    
    <div className="min-h-screen bg-[#0B0816] text-slate-100 p-4 md:p-8 pb-24 relative overflow-x-hidden">
      {/* Royal Purple Ambient Glows */}
      
      <div className="absolute -top-32 left-1/4 w-96 h-96 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      
      <div className="absolute top-40 -right-24 w-80 h-80 bg-fuchsia-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Sidebar Overlay & Panel (Royal Purple Theme) */}
      {isSidebarOpen && (
        
        <div className="fixed inset-0 z-50 flex justify-end">

          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setIsSidebarOpen(false)}
          />

          <div className="relative w-80 bg-[#120D24] border-l border-purple-900/60 p-6 flex flex-col justify-between h-full z-10 shadow-2xl overflow-y-auto">
            <div>
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-purple-900/50">
                <div>
                  <h2 className="font-bold text-base bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                    Searchify Hub
                  </h2>
                  <p className="text-[11px] text-purple-200/70 truncate max-w-[190px]">
                    {user ? user.email : "Welcome, Guest"}
                  </p>
                </div> 
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="text-white bg-purple-900/50 hover:bg-purple-800/70 p-2 rounded-xl text-xs font-bold transition-all"
                >
                  ✕
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex flex-col gap-2.5">
                <Link
                  href="/"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1A1333] hover:bg-[#231A45] text-xs font-semibold text-purple-100 transition-all border border-purple-800/50"
                >
                  ← Change Semester
                </Link>
                <a
  href="https://chat.whatsapp.com/HE5edUe3Ge407I660URrDM"
  target="_blank"
  rel="noopener noreferrer"
  onClick={() => setIsSidebarOpen(false)}
  className="flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-600/25 to-green-600/25 hover:from-emerald-600/40 hover:to-green-600/40 text-xs font-extrabold text-emerald-200 border border-emerald-500/40 shadow-lg shadow-emerald-900/20 transition-all"
>
  <span className="flex items-center gap-2.5">
    💬 Join WhatsApp Community
  </span>
  <span className="px-2 py-0.5 text-[9px] rounded-full bg-emerald-500 text-slate-950 font-black uppercase tracking-wider">
    Live
  </span>
</a>
                <Link
                  href="/sem-3?focus=true"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-blue-600/15 hover:bg-blue-600/25 text-xs font-bold text-blue-300 border border-blue-500/30 transition-all"
                >
                  <span>📘 Go to Sem 3 Hub</span>
                  <span>→</span>
                </Link>

                {user ? (
                  <>
                    <Link
                      href="/profile"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1A1333] hover:bg-[#231A45] text-xs font-semibold text-purple-100 transition-all border border-purple-800/50"
                    >
                      👤 Profile
                    </Link>

                    <Link
                      href="/upload?semester=Semester%204"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1A1333] hover:bg-[#231A45] text-xs font-semibold text-purple-100 transition-all border border-purple-800/50"
                    >
                      📤 Upload Material
                    </Link>

                    <Link
                      href="/messages"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1A1333] hover:bg-[#231A45] text-xs font-semibold text-purple-100 transition-all border border-purple-800/50"
                    >
                      💬 Messages
                    </Link>

                    <Link
                      href="/settings"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-[#1A1333] hover:bg-[#231A45] text-xs font-semibold text-purple-100 transition-all border border-purple-800/50"
                    >
                      ⚙️ Settings
                    </Link>

                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setIsSidebarOpen(false)}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-xs font-bold text-red-400 border border-red-500/40 transition-all"
                      >
                        🛡️ Admin Panel
                      </Link>
                    )}
                  </>
                ) : (
                  <Link
                    href="/login?next=/sem-4"
                    onClick={() => setIsSidebarOpen(false)}
                    className="block text-center py-3 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white text-xs font-bold shadow-lg mt-2"
                  >
                    Login / Sign Up
                  </Link>
                )}
              </div>
            </div>

            {/* Logout Option */}
            <div className="pt-4 mt-6 border-t border-purple-900/50">
              {user && (
                <button
                  onClick={handleLogout}
                  className="w-full py-3 rounded-xl bg-red-600/20 hover:bg-red-600/30 text-red-400 text-xs font-bold border border-red-500/30 transition-all flex items-center justify-center gap-2"
                >
                  🚪 Logout
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="max-w-5xl mx-auto relative z-10">
        {/* Top Countdown Strip */}
        {daysLeft !== null && (
          <div className="mb-5 px-4 py-2 rounded-xl bg-gradient-to-r from-purple-900/40 via-fuchsia-900/30 to-purple-900/40 border border-purple-500/30 flex items-center justify-between text-[11px]">
            <span className="text-purple-200 font-semibold">
              ⏳ BCA Sem 4 Exam Readiness
            </span>
            <span className="font-bold text-fuchsia-300">
              {daysLeft} days left
            </span>
          </div>
        )}

        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-5 border-b border-purple-900/50">
          <div>
            <Link
              href="/"
              className="text-xs font-semibold text-purple-300 hover:text-purple-200 transition-colors"
            >
              ← Change Semester
            </Link>
            
            <h1 className="text-3xl md:text-4xl font-black mt-1 tracking-tight text-white">
              Searchify{" "}
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                Sem 4
              </span>
            </h1>
            <p className="text-xs text-purple-200/70 mt-1">
              BCA Semester 4 • 7 Subjects • Clean Notes, PYQs & Practicals
            </p>
          </div>

          <Link
            href="/upload?semester=Semester%204"
            className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 text-xs font-bold text-white shadow-lg shadow-purple-900/40 transition-all"
          >
            + Upload Sem 4 PDF
          </Link>
        </div>

        {/* Search Bar + Hamburger Menu Button */}
        <div className="mb-5 flex items-center gap-3">
          <div className="relative flex-1">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-purple-400 text-lg pointer-events-none">🔍
            </span>
            <input
              ref={searchInputRef}
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") handleClearSearch();
              }}
              placeholder="Search DAA, Python, UI/UX, CNS, or PYQs... [Esc to clear]"
              className="w-full pl-12 pr-12 py-4 rounded-2xl bg-[#151029]/85 backdrop-blur-md border border-purple-500/40 focus:border-fuchsia-400 text-sm md:text-base text-white placeholder-purple-300/50 shadow-[0_0_30px_rgba(168,85,247,0.16)] focus:outline-none transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-purple-900/80 hover:bg-purple-800 text-purple-200 hover:text-white text-xs font-bold transition-all"
              >
                ✕
              </button>
            )}
          </div>
          <NotificationBell semester="Semester 4" />
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-4 rounded-2xl bg-[#151029]/90 border border-purple-500/40 hover:bg-[#211842] text-purple-200 transition-all shadow-xl flex items-center justify-center shrink-0 active:scale-95"
            aria-label="Toggle Menu"
          >
            <div className="w-5 h-5 flex flex-col justify-between items-center">
              <span className="w-full h-0.5 bg-purple-300 rounded-full" />
              <span className="w-full h-0.5 bg-purple-300 rounded-full" />
              <span className="w-full h-0.5 bg-purple-300 rounded-full" />
            </div>
          </button>
        </div>

        {/* Quick Subject Filter Chips (Horizontal Scroll) */}
        <div className="mb-5 flex gap-2 overflow-x-auto pb-2 no-scrollbar">
          {SEM4_SUBJECTS.map((subj) => {
            const active = selectedSubject === subj;
            return (
              <button
                key={subj}
                onClick={() => setSelectedSubject(subj)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border transition-all shrink-0 ${
                  active
                    ? "bg-purple-600 text-white border-purple-400 shadow-md shadow-purple-900/40"
                    : "bg-[#151029]/80 text-purple-200/80 border-purple-900/60 hover:border-purple-500/50"
                }`}
              >
                {subj}
              </button>
            );
          })}
        </div>

        {/* Category Tabs + Grid/List View Toggle */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                    active
                      ? "bg-fuchsia-500/25 text-fuchsia-200 border border-fuchsia-400/50"
                      : "bg-[#130E26]/70 text-slate-400 border border-purple-900/40 hover:text-purple-200"
                  }`}
                >
                  {cat === "Saved" ? `🔖 Saved (${savedIds.length})` : cat}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 bg-[#130E26]/90 p-1 rounded-xl border border-purple-900/50">
            <button
              onClick={() => setViewMode("grid")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                viewMode === "grid"
                  ? "bg-purple-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              Grid
            </button>
            <button
              onClick={() => setViewMode("list")}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                viewMode === "list"
                  ? "bg-purple-600 text-white"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              List
            </button>
          </div>
        </div>

        {/* Results Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xs font-bold uppercase tracking-wider text-purple-300">
            📚 Sem 4 Materials ({filteredMaterials.length})
          </h2>
          {(searchQuery || selectedSubject !== "All" || selectedCategory !== "All") && (
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedSubject("All");
                setSelectedCategory("All");
              }}
              className="text-xs font-semibold text-fuchsia-300 hover:text-fuchsia-200"
            >
              Reset All
            </button>
          )}
        </div>

        {/* Results List / Grid */}
        {loading ? (
          <p className="text-center py-12 text-sm text-purple-300/60">
            Loading Semester 4 resources...
          </p>
        ) : filteredMaterials.length === 0 ? (
          <div className="bg-[#130E26]/70 border border-dashed border-purple-800/70 rounded-2xl p-10 text-center">
            <p className="text-sm text-purple-200 font-semibold">
              {selectedCategory === "Saved"
                ? "Abhi koi material bookmark nahi kiya hai."
                : searchQuery
                ? `No results found for "${searchQuery}"`
                : "Is filter ke liye abhi koi file upload nahi hui hai."}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/messages"
                className="px-4 py-2 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-xs font-bold text-purple-200 transition-all"
              >
                Request this Note
              </Link>
              <Link
                href="/upload?semester=Semester%204"
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 text-xs font-bold text-white transition-all"
              >
                + Upload First PDF
              </Link>
            </div>
          </div>
        ) : (
          <div
            className={
              viewMode === "grid"
                ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
                : "flex flex-col gap-3"
            }
          >
            {filteredMaterials.map((item) => {
              const saved = savedIds.includes(String(item.id));
              const isNew = isRecentlyAdded(item.created_at);

              return (
                <div
                  key={item.id}
                  className={`bg-[#130E26]/90 border border-purple-900/60 hover:border-purple-400/60 p-5 rounded-2xl shadow-xl transition-all flex ${
                    viewMode === "list"
                      ? "flex-col sm:flex-row sm:items-center justify-between gap-4"
                      : "flex-col justify-between"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30">
                          {item.subject}
                        </span>
                        {isNew && (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-extrabold bg-pink-500/20 text-pink-300 border border-pink-500/40 uppercase">
                            NEW
                          </span>
                        )}
                      </div>

                      <button
                        onClick={() => toggleSave(String(item.id))}
                        aria-label="Bookmark material"
                        className={`text-sm px-2 py-1 rounded-lg transition-all ${
                          saved
                            ? "bg-purple-500/30 text-yellow-300"
                            : "text-slate-500 hover:text-purple-300"
                        }`}
                        title={saved ? "Remove from Saved" : "Save for Exam"}
                      >
                        {saved ? "★" : "☆"}
                      </button>
                    </div>

                    <h3 className="text-base font-bold text-white mt-3">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-400 mt-0.5">
                      By: {item.uploaded_by || "Student"}
                    </p>
                  </div>

                  <div
                    className={`flex items-center gap-2 ${
                      viewMode === "grid"
                        ? "mt-5 pt-3 border-t border-purple-900/40 justify-end"
                        : "shrink-0"
                    }`}
                  >
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-[#1E1738] hover:bg-[#2A204D] text-xs font-semibold text-purple-200 border border-purple-800/60 transition-all"
                    >
                      View
                    </a>
                    <button
                      onClick={() =>
                        handleDownload(item.file_url, `${item.title}.pdf`)
                      }
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:opacity-90 text-xs font-bold text-white transition-all"
                    >
                      Download
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Floating Bottom-Right Actions */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        {showScrollTop && (
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Back to top"
            className="w-11 h-11 rounded-full bg-[#1C1535] hover:bg-[#281E4B] border border-purple-600/50 text-purple-200 text-sm font-bold shadow-xl flex items-center justify-center transition-all"
          >
            ↑
          </button>
        )}
        <Link
          href="/upload?semester=Semester%204"
          className="px-4 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:opacity-95 text-white text-xs font-bold shadow-2xl shadow-purple-900/50 flex items-center gap-2 transition-all"
        >
          + Upload
        </Link>
      </div>
    </div>
  );
}

export default function Sem4Page() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#0B0816] text-purple-300 flex items-center justify-center text-sm">
          Loading Sem 4...
        </div>
      }
    >
      <Sem4Content />
    </Suspense>
  );
}