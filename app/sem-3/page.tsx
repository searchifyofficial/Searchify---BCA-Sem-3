"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import NotificationBell from "@/components/NotificationBell";

export default function Home() {
  const searchInputRef = useRef<HTMLInputElement>(null);

  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [materials, setMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const router = useRouter();

  const suggestions = [
    "Computer Networking",
    "Mathematics - III",
    "OOPJ",
    "DTI",
    "Version Controlling",
    "Operating System",
  ];

  // Page khulte hi search bar auto-focus karo
  useEffect(() => {
    const timer = setTimeout(() => {
      searchInputRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // Scroll position track karo "Back to Top" button ke liye
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      const currentUser = session?.user || null;
      setUser(currentUser);

      if (currentUser) {
        checkAdminRole(currentUser);
      }
    });
    fetchMaterials();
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

    if (profile?.role === "admin") {
      setIsAdmin(true);
    }
  };

  const fetchMaterials = async () => {
    try {
      const { data, error } = await supabase
        .from("materials")
        .select("*")
        .eq("approved", true)
        .eq("is_gtu_prep", false)
        .eq("semester", "Semester 3")
        .order("created_at", { ascending: false });

      if (error) console.error("Error fetching materials:", error.message);
      else setMaterials(data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsAdmin(false);
    setIsSidebarOpen(false);
    router.refresh();
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    searchInputRef.current?.focus();
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Direct blob download function for Supabase storage files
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
    } catch (error) {
      console.error("Download failed:", error);
      window.open(fileUrl, "_blank");
    }
  };

  const filteredMaterials = materials.filter((item) => {
    const queryWords = searchQuery.toLowerCase().trim().split(/\s+/);
    const textToSearch = `${item.title} ${item.subject} ${item.semester}`.toLowerCase();
    return queryWords.every((word) => textToSearch.includes(word));
  });

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 relative overflow-x-hidden flex flex-col">
      {/* Sidebar Overlay & Panel */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setIsSidebarOpen(false)}
          />

          <div className="relative w-80 bg-slate-900 border-l border-slate-800 p-6 flex flex-col justify-between h-full z-10 shadow-2xl overflow-y-auto">
            <div>
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-800">
                <div>
                  <h2 className="font-bold text-base bg-gradient-to-r from-blue-400 to-red-500 bg-clip-text text-transparent">
                    Searchify Hub
                  </h2>
                  <p className="text-[11px] text-slate-400 truncate max-w-[190px]">
                    {user ? user.email : "Welcome, Guest"}
                  </p>
                </div>
                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="text-white bg-slate-800 hover:bg-slate-700 p-2 rounded-xl text-xs font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Navigation Menu Links */}
              <div className="flex flex-col gap-2.5">
                <Link
                  href="/"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-all border border-slate-700"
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
                {/* Highlighted GTU PREP* Link */}
                <Link
                  href="/gtu-prep"
                  onClick={() => setIsSidebarOpen(false)}
                  className="flex items-center justify-between px-4 py-3 rounded-xl bg-gradient-to-r from-blue-600/20 to-red-600/20 hover:from-blue-600/30 hover:to-red-600/30 text-xs font-extrabold text-white border border-blue-500/40 shadow-lg transition-all"
                >
                  <span className="flex items-center gap-2.5">🎯 GTU PREP*</span>
                  <span className="px-2 py-0.5 text-[9px] rounded-full bg-red-500 text-white uppercase tracking-wider">
                    Exam
                  </span>
                </Link>

                {user ? (
                  <>
                    <Link
                      href="/profile"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-all border border-slate-700"
                    >
                      👤 Profile
                    </Link>

                    <Link
                      href="/upload?semester=Semester%203"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-all border border-slate-700"
                    >
                      📤 Upload Material
                    </Link>

                    <Link
                      href="/messages"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-all border border-slate-700"
                    >
                      💬 Messages
                    </Link>

                    <Link
                      href="/settings"
                      onClick={() => setIsSidebarOpen(false)}
                      className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-800/60 hover:bg-slate-700 text-xs font-semibold text-slate-200 transition-all border border-slate-700"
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
                    href="/login"
                    onClick={() => setIsSidebarOpen(false)}
                    className="block text-center py-3 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 text-white text-xs font-bold shadow-lg mt-2"
                  >
                    Login / Sign Up
                  </Link>
                )}
              </div>
            </div>

            {/* Logout Option */}
            <div className="pt-4 mt-6 border-t border-slate-800">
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

      {/* Active Search & Repository Dashboard View */}
      <div className="flex-1 max-w-4xl w-full mx-auto p-4 md:p-6 pb-24 transition-all duration-500">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="text-[11px] font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            >
              ← Change Semester
            </Link>
            <h1 className="text-2xl font-extrabold bg-gradient-to-r from-blue-400 to-red-500 bg-clip-text text-transparent mt-0.5">
              Searchify Sem 3
            </h1>
            <p className="text-slate-400 text-xs mt-0.5">
              Instant search across all BCA Semester 3 materials
            </p>
          </div>

          <Link
            href="/gtu-prep"
            className="px-3.5 py-2.5 rounded-2xl bg-slate-900 border border-blue-500/40 hover:bg-slate-800 text-xs font-bold text-blue-400 transition-all shadow-lg shrink-0"
          >
            🎯 GTU PREP*
          </Link>
        </div>

        {/* Search Bar + Clear (✕) Button + Esc Shortcut + Menu Button */}
        <div className="mb-4 flex items-center gap-3">
          <div className="relative flex-1">
            <input
              ref={searchInputRef}
              type="text"
              autoFocus
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Escape") handleClearSearch();
              }}
              placeholder="Type keywords (e.g. OOPJ unit 1)... [Esc to clear]"
              className="w-full px-5 py-4 pl-12 pr-12 rounded-2xl bg-slate-900 border border-slate-800 text-slate-100 text-sm focus:outline-none focus:border-blue-500 shadow-2xl transition-all"
            />
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none">
              🔍
            </span>

            {/* Clear Button */}
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-bold transition-all"
              >
                ✕
              </button>
            )}
          </div>
          <NotificationBell semester="Semester 3" />
          <button
            onClick={() => setIsSidebarOpen(true)}
            className="p-4 rounded-2xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 transition-all shadow-xl flex items-center justify-center shrink-0 active:scale-95"
            aria-label="Toggle Menu"
          >
            <div className="w-5 h-5 flex flex-col justify-between items-center">
              <span className="w-full h-0.5 bg-slate-300 rounded-full" />
              <span className="w-full h-0.5 bg-slate-300 rounded-full" />
              <span className="w-full h-0.5 bg-slate-300 rounded-full" />
            </div>
          </button>
        </div>

        <div className="mb-8 flex flex-wrap items-center gap-2">
          <span className="text-[11px] text-slate-500 font-medium">Suggestions:</span>
          {suggestions.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                setSearchQuery(item);
                searchInputRef.current?.focus();
              }}
              className="px-3 py-1 rounded-full bg-slate-900 hover:bg-slate-800 text-xs text-slate-300 border border-slate-800 transition-all"
            >
              {item}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-slate-300">
            {searchQuery
              ? `Search Results (${filteredMaterials.length})`
              : `All Approved Materials (${filteredMaterials.length})`}
          </h2>
          {searchQuery && (
            <button
              onClick={handleClearSearch}
              className="text-xs font-semibold text-blue-400 hover:text-blue-300 transition-colors"
            >
              Reset Filter
            </button>
          )}
        </div>

        {loading ? (
          <p className="text-slate-500 text-center py-10">Loading study materials...</p>
        ) : filteredMaterials.length === 0 ? (
          <div className="text-center py-16 px-4 bg-slate-900/40 rounded-2xl border border-slate-800/80">
            <p className="text-slate-300 text-sm font-semibold">
              No matching study materials found.
            </p>
            {searchQuery && (
              <>
                <p className="text-slate-500 text-xs mt-1">
                  Try a different keyword or reset your search.
                </p>
                <button
                  onClick={handleClearSearch}
                  className="mt-4 px-5 py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-xs font-bold text-blue-300 transition-all"
                >
                  Clear Search
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMaterials.map((item) => (
              <div
                key={item.id}
                className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col justify-between hover:border-slate-700 transition-all"
              >
                <div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                    {item.subject}
                  </span>
                  <h3 className="text-base font-bold mt-2.5 text-slate-100">{item.title}</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Semester: {item.semester}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">
                    By: {item.uploaded_by || "Student"}
                  </span>

                  <div className="flex items-center gap-2">
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-300 border border-slate-700 transition-all"
                    >
                      View 👁️
                    </a>

                    <button
                      onClick={() => handleDownload(item.file_url, `${item.title}.pdf`)}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-red-600 hover:opacity-90 text-xs font-semibold text-white shadow-md transition-all"
                    >
                      Download 📥
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Floating Bottom-Right Actions: Back to Top + Quick Upload */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        {showScrollTop && (
          <button
            onClick={scrollToTop}
            aria-label="Back to top"
            className="w-11 h-11 rounded-full bg-slate-800/95 hover:bg-slate-700 border border-slate-600 text-white text-sm font-bold shadow-xl flex items-center justify-center transition-all active:scale-95"
          >
            ↑
          </button>
        )}

        <Link
          href="/upload?semester=Semester%203"
          className="px-4 py-3 rounded-2xl bg-gradient-to-r from-blue-600 to-red-600 hover:opacity-95 text-white text-xs font-bold shadow-2xl shadow-blue-900/40 flex items-center gap-2 transition-all active:scale-95"
        >
          <span>+ Upload</span>
        </Link>
      </div>
    </div>
  );
}