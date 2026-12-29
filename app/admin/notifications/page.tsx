"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

const ADMIN_EMAILS = [
  "atul114p@gmail.com",
  "theaevogaming@gmail.com",
  "searchifyofficial@gmail.com",
];

export default function AdminNotificationsPage() {
  const router = useRouter();
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);

  // Form states
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [semester, setSemester] = useState<"All" | "Semester 3" | "Semester 4">("All");
  const [link, setLink] = useState("");
  const [sending, setSending] = useState(false);

  // Existing notifications
  const [notifications, setNotifications] = useState<any[]>([]);
  const [toast, setToast] = useState<{ type: "error" | "success"; text: string } | null>(null);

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
      router.push("/login?next=/admin/notifications");
      return;
    }

    const userEmail = session.user.email || "";
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", session.user.id)
      .single();

    if (profile?.role === "admin" || ADMIN_EMAILS.includes(userEmail)) {
      setIsAdmin(true);
      fetchNotifications();
    } else {
      router.push("/");
    }
  };

  const fetchNotifications = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      showToast("error", "Error loading notifications: " + error.message);
    } else {
      setNotifications(data || []);
    }
    setLoading(false);
  };

  const handlePushNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) {
      showToast("error", "Title aur Message dono required hain.");
      return;
    }

    setSending(true);
    const { data, error } = await supabase
      .from("notifications")
      .insert([
        {
          title: title.trim(),
          message: message.trim(),
          semester,
          link: link.trim() || null,
        },
      ])
      .select()
      .single();

    setSending(false);

    if (error) {
      showToast("error", "Push failed: " + error.message);
    } else {
      setNotifications((prev) => [data, ...prev]);
      setTitle("");
      setMessage("");
      setSemester("All");
      setLink("");
      showToast("success", "Notification live ho gaya! 🔔");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Is notification ko delete karna hai?")) return;

    const { error } = await supabase.from("notifications").delete().eq("id", id);

    if (error) {
      showToast("error", "Delete failed: " + error.message);
    } else {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      showToast("success", "Notification deleted.");
    }
  };

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#070612] text-purple-300 flex items-center justify-center text-sm">
        Verifying Admin Access...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 p-5 md:p-10 relative overflow-x-hidden">
      {/* Ambient Glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-32 -right-24 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10 space-y-6">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 pb-5 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent">
              Push Notifications
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Sem 3 & Sem 4 ke students ke bell icon par instant alerts bhejo
            </p>
          </div>
          <Link
            href="/admin"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700 transition-all"
          >
            ← Back to Admin
          </Link>
        </div>

        {/* Toast Banner */}
        {toast && (
          <div
            className={`p-3 rounded-xl text-xs font-semibold border ${
              toast.type === "error"
                ? "bg-red-500/10 text-red-400 border-red-500/30"
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
            }`}
          >
            {toast.text}
          </div>
        )}

        {/* Push Notification Form */}
        <form
          onSubmit={handlePushNotification}
          className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl space-y-4"
        >
          <h2 className="text-sm font-bold text-slate-100">
            🔔 Send New Notification
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1.5">
                Title
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. DAA Unit 2 Notes Added!"
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1.5">
                Target Semester
              </label>
              <select
                value={semester}
                onChange={(e) =>
                  setSemester(e.target.value as "All" | "Semester 3" | "Semester 4")
                }
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
              >
                <option value="All">All Students (Sem 3 & Sem 4)</option>
                <option value="Semester 3">Semester 3 Only</option>
                <option value="Semester 4">Semester 4 Only</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1.5">
              Message
            </label>
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Short update likho jo bell dropdown mein dikhega..."
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500 resize-none"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold uppercase text-slate-400 mb-1.5">
              Redirect Link (Optional)
            </label>
            <input
              type="text"
              value={link}
              onChange={(e) => setLink(e.target.value)}
              placeholder="e.g. /sem-4 ya /gtu-prep (blank chhod sakte ho)"
              className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 via-fuchsia-600 to-blue-600 hover:opacity-95 text-white text-xs font-bold shadow-lg transition-all disabled:opacity-60"
          >
            {sending ? "Sending..." : "Push Notification 🚀"}
          </button>
        </form>

        {/* Sent Notifications List */}
        <div>
          <h2 className="text-sm font-bold text-slate-200 mb-3">
            Sent Notifications ({notifications.length})
          </h2>

          {loading ? (
            <p className="text-xs text-slate-500 py-8 text-center">Loading...</p>
          ) : notifications.length === 0 ? (
            <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-10 text-center text-xs text-slate-400">
              Abhi tak koi notification push nahi kiya hai.
            </div>
          ) : (
            <div className="space-y-3">
              {notifications.map((n) => (
                <div
                  key={n.id}
                  className="bg-slate-900/90 border border-slate-800 p-4 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          n.semester === "Semester 4"
                            ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                            : n.semester === "Semester 3"
                            ? "bg-blue-500/15 text-blue-300 border-blue-500/30"
                            : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                        }`}
                      >
                        {n.semester}
                      </span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(n.created_at).toLocaleString()}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-2">{n.title}</h3>
                    <p className="text-xs text-slate-400 mt-0.5">{n.message}</p>
                    {n.link && (
                      <p className="text-[10px] text-purple-300 mt-1 font-mono">
                        Link: {n.link}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => handleDelete(n.id)}
                    className="px-3.5 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-400 text-xs font-bold shrink-0 self-start sm:self-center transition-all"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}