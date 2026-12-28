"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function SettingsPage() {
  const [user, setUser] = useState<any>(null);

  // Password states
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [passLoading, setPassLoading] = useState(false);
  const [passMsg, setPassMsg] = useState<{ type: "error" | "success"; text: string } | null>(null);

  // Preferences
  const [defaultSem, setDefaultSem] = useState<string>("ask");
  const [savedCount, setSavedCount] = useState<number>(0);
  const [copied, setCopied] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const router = useRouter();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!session) {
        router.push("/login?next=/settings");
      } else {
        setUser(session.user);
      }
    });

    try {
      const pref = localStorage.getItem("searchify_default_sem");
      if (pref) setDefaultSem(pref);

      const saved = localStorage.getItem("searchify_sem4_saved");
      if (saved) setSavedCount(JSON.parse(saved).length);
    } catch {}
  }, [router]);

  const showToast = (text: string) => {
    setToast(text);
    setTimeout(() => setToast(null), 2500);
  };

  const handleDefaultSemChange = (val: string) => {
    setDefaultSem(val);
    try {
      localStorage.setItem("searchify_default_sem", val);
      showToast("Default semester preference saved! ✅");
    } catch {}
  };

  const handleClearBookmarks = () => {
    try {
      localStorage.removeItem("searchify_sem4_saved");
      setSavedCount(0);
      showToast("All saved Sem 4 bookmarks cleared.");
    } catch {}
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText("searchifyofficial@gmail.com");
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg(null);

    if (!newPassword || newPassword.length < 6) {
      setPassMsg({
        type: "error",
        text: "Password kam se kam 6 characters ka hona chahiye.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPassMsg({
        type: "error",
        text: "Passwords match nahi kar rahe.",
      });
      return;
    }

    setPassLoading(true);
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setPassLoading(false);

    if (error) {
      setPassMsg({ type: "error", text: "Error: " + error.message });
    } else {
      setPassMsg({ type: "success", text: "Password updated successfully! 🎉" });
      setNewPassword("");
      setConfirmPassword("");
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 p-5 md:p-10 relative overflow-x-hidden">
      {/* Subtle Background Glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-20 -right-24 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-3xl mx-auto space-y-6 relative z-10">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 pb-5 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 via-purple-400 to-red-500 bg-clip-text text-transparent">
              Settings
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Manage your security, semester preferences & app info
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700 transition-all"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Inline Toast */}
        {toast && (
          <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
            {toast}
          </div>
        )}

        {/* 1. Preferences */}
        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4">
          <h2 className="text-base font-bold text-slate-100">⚙️ App Preferences</h2>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/80">
            <div>
              <p className="text-xs font-semibold text-slate-200">Default Semester</p>
              <p className="text-[11px] text-slate-400">
                Choose your preferred hub for quick access
              </p>
            </div>
            <select
              value={defaultSem}
              onChange={(e) => handleDefaultSemChange(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-100 focus:outline-none focus:border-purple-500"
            >
              <option value="ask">Always Ask (Intro Screen)</option>
              <option value="sem-3">Semester 3</option>
              <option value="sem-4">Semester 4</option>
            </select>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold text-slate-200">
                Saved Sem 4 Bookmarks ({savedCount})
              </p>
              <p className="text-[11px] text-slate-400">
                Clear locally saved PDFs from this device
              </p>
            </div>
            <button
              onClick={handleClearBookmarks}
              disabled={savedCount === 0}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-red-600/20 hover:text-red-300 border border-slate-700 text-xs font-semibold text-slate-300 transition-all disabled:opacity-40"
            >
              Clear Bookmarks
            </button>
          </div>
        </div>

        {/* 2. Security (Password Change) */}
        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl">
          <h2 className="text-base font-bold text-slate-100 mb-1">🔒 Change Password</h2>
          <p className="text-[11px] text-slate-400 mb-4">
            {user?.email ? `Logged in as: ${user.email}` : "Update your account password"}
          </p>

          <form onSubmit={handlePasswordChange} className="space-y-3.5">
            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                New Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter new password (min 6 chars)"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-4 py-2.5 pr-14 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-slate-400 hover:text-white"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                Confirm New Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            {passMsg && (
              <p
                className={`text-xs font-semibold ${
                  passMsg.type === "success" ? "text-emerald-400" : "text-red-400"
                }`}
              >
                {passMsg.text}
              </p>
            )}

            <button
              type="submit"
              disabled={passLoading}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 hover:opacity-95 text-white text-xs font-bold shadow-md transition-all disabled:opacity-60"
            >
              {passLoading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>

        {/* 3. Help & Feedback */}
        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-3">
          <h2 className="text-base font-bold text-slate-100">
            💬 Help & Feedback / Report Bug
          </h2>
          <p className="text-xs text-slate-400">
            Koi suggestion, missing notes, ya bug mile toh hume seedha email karo:
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <div className="px-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-purple-300 font-mono text-xs font-semibold select-all">
              searchifyofficial@gmail.com
            </div>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200 border border-slate-700 transition-all"
            >
              {copied ? "Copied! ✓" : "Copy"}
            </button>
          </div>
        </div>

        {/* 4. App Info */}
        <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-3">
          <h2 className="text-base font-bold text-slate-100">ℹ️ App Information</h2>
          <div className="grid grid-cols-2 gap-4 text-xs text-slate-300">
            <div>
              <p className="text-slate-500 text-[10px]">App Name</p>
              <p className="font-semibold">Searchify (BCA Sem 3 & Sem 4)</p>
            </div>
            <div>
              <p className="text-slate-500 text-[10px]">Version</p>
              <p className="font-semibold">v2.0.0</p>
            </div>
            <div>
              <p className="text-slate-500 text-[10px]">Developer</p>
              <p className="font-semibold">Searchify Team</p>
            </div>
            <div>
              <p className="text-slate-500 text-[10px]">Built With</p>
              <p className="font-semibold">Next.js, Supabase, Tailwind & Vercel</p>
            </div>
          </div>
        </div>

        {/* 5. Logout */}
        {user && (
          <button
            onClick={handleLogout}
            className="w-full py-3.5 rounded-2xl bg-red-600/15 hover:bg-red-600/25 border border-red-500/30 text-red-400 text-xs font-bold transition-all"
          >
            🚪 Logout from Searchify
          </button>
        )}
      </div>
    </div>
  );
}