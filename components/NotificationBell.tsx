"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

export default function NotificationBell({ semester }: { semester: "Semester 3" | "Semester 4" }) {
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNotifications();

    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [semester]);

  const fetchNotifications = async () => {
    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .in("semester", ["All", semester])
      .order("created_at", { ascending: false })
      .limit(10);

    if (!error && data) {
      setItems(data);
      const lastSeen = localStorage.getItem(`searchify_notif_seen_${semester}`);
      if (!lastSeen) {
        setUnreadCount(data.length);
      } else {
        const unread = data.filter((n) => new Date(n.created_at) > new Date(lastSeen)).length;
        setUnreadCount(unread);
      }
    }
  };

  const handleToggle = () => {
    const nextState = !open;
    setOpen(nextState);
    if (nextState) {
      localStorage.setItem(`searchify_notif_seen_${semester}`, new Date().toISOString());
      setUnreadCount(0);
    }
  };

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Bell Button */}
      <button
        onClick={handleToggle}
        aria-label="Notifications"
        className="relative p-3.5 rounded-2xl bg-slate-900/90 border border-slate-700/80 hover:bg-slate-800 text-slate-200 transition-all shadow-xl flex items-center justify-center active:scale-95"
      >
        <span className="text-base leading-none">🔔</span>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-500 text-white text-[10px] font-black flex items-center justify-center shadow-md">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown Panel */}
      {open && (
        <div className="absolute right-0 mt-2 w-72 sm:w-80 rounded-2xl bg-[#120D24]/95 backdrop-blur-xl border border-purple-500/30 shadow-2xl z-50 overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <h3 className="text-xs font-extrabold text-white">Updates & Alerts</h3>
            <span className="text-[10px] text-purple-300 font-semibold">{semester}</span>
          </div>

          <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/70">
            {items.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                Abhi koi naya update nahi hai.
              </p>
            ) : (
              items.map((n) => (
                <div key={n.id} className="p-3.5 hover:bg-slate-800/40 transition-colors">
                  <p className="text-xs font-bold text-slate-100">{n.title}</p>
                  <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-[9px] text-slate-500">
                      {new Date(n.created_at).toLocaleDateString()}
                    </span>
                    {n.link && (
                      <Link
                        href={n.link}
                        onClick={() => setOpen(false)}
                        className="text-[10px] font-bold text-purple-300 hover:underline"
                      >
                        Open →
                      </Link>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}