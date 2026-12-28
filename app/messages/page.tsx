"use client";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type ChatFilter = "All" | "Private" | "Pinned";

export default function MessagesPage() {
  const [user, setUser] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [messages, setMessages] = useState<any[]>([]);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [text, setText] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [activeMsgMenu, setActiveMsgMenu] = useState<string | null>(null);
  const [chatFilter, setChatFilter] = useState<ChatFilter>("All");
  const [banner, setBanner] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const prevCountRef = useRef<number>(0);
  const router = useRouter();

  useEffect(() => {
    checkUserAndFetch();
    fetchUsersList();
    cleanupOldMessages(); // Sirf 1 baar load par run hoga

    // Supabase Realtime Subscription
    const channel = supabase
      .channel("public:messages")
      .on("postgres_changes", { event: "*", schema: "public", table: "messages" }, () => {
        fetchMessages();
      })
      .subscribe();

    // Fallback polling (sirf fetch, no delete, no forced scroll)
    const interval = setInterval(() => {
      fetchMessages();
    }, 4000);

    return () => {
      supabase.removeChannel(channel);
      clearInterval(interval);
    };
  }, []);

  const showToast = (type: "error" | "success", text: string) => {
    setBanner({ type, text });
    setTimeout(() => setBanner(null), 3500);
  };

  const cleanupOldMessages = async () => {
    const twelveHoursAgo = new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString();
    await supabase.from("messages").delete().lt("created_at", twelveHoursAgo);
  };

  const checkUserAndFetch = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login?next=/messages");
      return;
    }

    const currentUser = session.user;
    setUser(currentUser);

    if (
      currentUser.email === "theaevogaming@gmail.com" ||
      currentUser.email === "searchifyofficial@gmail.com" ||
      currentUser.email === "atul114p@gmail.com"
    ) {
      setIsAdmin(true);
    } else {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .single();
      if (profile?.role === "admin") setIsAdmin(true);
    }

    fetchMessages(true);
  };

  const fetchUsersList = async () => {
    const { data } = await supabase.from("profiles").select("email, name");
    if (data) setAllUsers(data);
  };

  const fetchMessages = async (forceScroll = false) => {
    const { data, error } = await supabase
      .from("messages")
      .select("*")
      .order("created_at", { ascending: true });

    if (!error && data) {
      setMessages(data);
      // Sirf tab scroll karo jab naya message aaye ya pehli baar load ho
      if (forceScroll || data.length > prevCountRef.current) {
        prevCountRef.current = data.length;
        scrollToBottom();
      } else {
        prevCountRef.current = data.length;
      }
    }
  };

  const scrollToBottom = () => {
    setTimeout(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setText(val);
    if (val.endsWith("@") || (val.startsWith("@") && !val.includes(" "))) {
      setShowUserDropdown(true);
    } else {
      setShowUserDropdown(false);
    }
  };

  const selectUserForMention = (targetEmail: string) => {
    const namePart = targetEmail.split("@")[0];
    setText(`@${namePart} `);
    setShowUserDropdown(false);
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] || null;
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!text.trim() && !imageFile) || !user) return;

    setUploading(true);
    try {
      let imageUrl = null;
      if (imageFile) {
        const fileExt = imageFile.name.split(".").pop();
        const fileName = `msg_${Date.now()}_${Math.random().toString(36).slice(2)}.${fileExt}`;
        const { error: uploadError } = await supabase.storage
          .from("materials")
          .upload(fileName, imageFile);

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
          .from("materials")
          .getPublicUrl(fileName);
        imageUrl = urlData.publicUrl;
      }

      let receiverEmail = null;
      if (text.trim().startsWith("@")) {
        const parts = text.trim().split(" ");
        const mentionedName = parts[0].substring(1).toLowerCase();
        const found = allUsers.find(
          (u) =>
            u.email.toLowerCase().includes(mentionedName) ||
            (u.name && u.name.toLowerCase().includes(mentionedName))
        );
        if (found) receiverEmail = found.email;
      }

      const senderName = user.email.split("@")[0].toUpperCase();

      const { error: insertError } = await supabase.from("messages").insert([
        {
          sender_email: user.email,
          sender_name: senderName,
          receiver_email: receiverEmail,
          content: text.trim(),
          image_url: imageUrl,
          is_pinned: false,
        },
      ]);

      if (insertError) throw insertError;

      setText("");
      setImageFile(null);
      setImagePreview(null);
      setShowUserDropdown(false);
      fetchMessages(true);
    } catch (err: any) {
      showToast("error", "Error sending message: " + err.message);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteMessage = async (msgId: string, senderEmail: string) => {
    if (!isAdmin && user?.email !== senderEmail) {
      showToast("error", "You can only delete your own messages!");
      return;
    }
    if (!confirm("Are you sure you want to delete this message?")) return;

    const { error } = await supabase.from("messages").delete().eq("id", msgId);
    if (!error) {
      setMessages((prev) => prev.filter((m) => m.id !== msgId));
      showToast("success", "Message deleted.");
    }
  };

  const handleTogglePin = async (msgId: string, currentPin: boolean) => {
    if (!isAdmin) {
      showToast("error", "Only admins can pin messages!");
      return;
    }
    const { error } = await supabase
      .from("messages")
      .update({ is_pinned: !currentPin })
      .eq("id", msgId);

    if (!error) {
      fetchMessages();
      showToast("success", !currentPin ? "Message pinned! 📌" : "Message unpinned.");
    }
  };

  const handlePrivateReply = (senderEmail: string) => {
    const namePart = senderEmail.split("@")[0];
    setText(`@${namePart} `);
    setShowUserDropdown(false);
  };

  // Visibility Filter (Public + Own Private Mentions + Admin Sees All)
  const visibleMessages = messages.filter((msg) => {
    if (isAdmin) return true;
    if (!msg.receiver_email) return true;

    const currentEmail = user?.email?.toLowerCase().trim();
    const msgSender = msg.sender_email?.toLowerCase().trim();
    const msgReceiver = msg.receiver_email?.toLowerCase().trim();

    return msgSender === currentEmail || msgReceiver === currentEmail;
  });

  // Tab Filter
  const displayedMessages = visibleMessages.filter((msg) => {
    if (chatFilter === "Private") return Boolean(msg.receiver_email);
    if (chatFilter === "Pinned") return Boolean(msg.is_pinned);
    return true;
  });

  const pinnedMessages = visibleMessages.filter((m) => m.is_pinned);

  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 flex flex-col h-screen">
      {/* Header */}
      <div className="p-4 bg-slate-900/95 border-b border-slate-800 flex justify-between items-center z-10 shadow-md">
        <div>
          <h1 className="text-lg font-extrabold bg-gradient-to-r from-blue-400 via-purple-400 to-red-500 bg-clip-text text-transparent">
            Searchify Community Chat
          </h1>
          <p className="text-[10px] text-slate-400">
            Live sync • 12hr auto-delete • Tap any message for options
          </p>
        </div>
        <Link
          href="/"
          className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all"
        >
          ← Home
        </Link>
      </div>

      {/* Inline Toast Banner */}
      {banner && (
        <div
          className={`px-4 py-2 text-xs font-semibold text-center border-b ${
            banner.type === "error"
              ? "bg-red-500/15 text-red-300 border-red-500/30"
              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
          }`}
        >
          {banner.text}
        </div>
      )}

      {/* Filter Tabs */}
      <div className="px-4 py-2 bg-slate-900/60 border-b border-slate-800/80 flex items-center justify-center gap-2">
        {(["All", "Private", "Pinned"] as ChatFilter[]).map((tab) => {
          const active = chatFilter === tab;
          return (
            <button
              key={tab}
              onClick={() => setChatFilter(tab)}
              className={`px-3.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                active
                  ? "bg-purple-600 text-white shadow-md"
                  : "bg-slate-900 text-slate-400 border border-slate-800 hover:text-white"
              }`}
            >
              {tab === "Pinned" ? `📌 Pinned (${pinnedMessages.length})` : tab}
            </button>
          );
        })}
      </div>

      {/* Pinned Banner (Only on All tab) */}
      {chatFilter === "All" && pinnedMessages.length > 0 && (
        <div className="bg-blue-600/10 border-b border-blue-500/20 px-4 py-2 flex items-center gap-2 overflow-x-auto">
          <span className="text-[11px] font-bold text-blue-400 shrink-0">📌 Pinned:</span>
          {pinnedMessages.map((pin) => (
            <div
              key={pin.id}
              className="text-[11px] bg-slate-900 px-3 py-1 rounded-lg border border-blue-500/30 text-slate-300 truncate max-w-xs shrink-0"
            >
              <span className="font-semibold text-blue-400">{pin.sender_name}:</span>{" "}
              {pin.content}
            </div>
          ))}
        </div>
      )}

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 max-w-4xl w-full mx-auto">
        {displayedMessages.length === 0 ? (
          <div className="text-center py-20 text-slate-500 text-sm">
            {chatFilter === "All"
              ? "No messages yet. Start the conversation below!"
              : `No ${chatFilter.toLowerCase()} messages right now.`}
          </div>
        ) : (
          displayedMessages.map((msg) => {
            const isMe = msg.sender_email === user?.email;
            const isMenuOpen = activeMsgMenu === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
              >
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[11px] font-semibold text-slate-400">
                    {msg.sender_name}
                  </span>
                  <span className="text-[9px] text-slate-600">
                    {new Date(msg.created_at).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                  {msg.receiver_email && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-purple-500/15 text-purple-300 border border-purple-500/30">
                      Private
                    </span>
                  )}
                  {msg.is_pinned && (
                    <span className="text-[9px] text-amber-400 font-bold">📌</span>
                  )}
                </div>

                <div
                  onClick={() => setActiveMsgMenu(isMenuOpen ? null : msg.id)}
                  className={`p-3.5 rounded-2xl max-w-md shadow-md text-xs cursor-pointer transition-all ${
                    isMe
                      ? "bg-gradient-to-br from-blue-600 to-purple-600 text-white rounded-tr-none"
                      : "bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none"
                  }`}
                >
                  {msg.content && (
                    <p className="leading-relaxed whitespace-pre-wrap">{msg.content}</p>
                  )}

                  {msg.image_url && (
                    <div className="mt-2.5">
                      <img
                        src={msg.image_url}
                        alt="Attachment"
                        className="rounded-xl max-h-56 w-full object-cover border border-white/10 shadow-lg"
                      />
                    </div>
                  )}
                </div>

                {/* Clean Action Bar Below Bubble (No overlapping text!) */}
                {isMenuOpen && (
                  <div className="mt-1.5 flex items-center gap-1.5 bg-slate-900/95 p-1 rounded-xl border border-slate-700 shadow-lg">
                    {!isMe && (
                      <button
                        onClick={() => {
                          handlePrivateReply(msg.sender_email);
                          setActiveMsgMenu(null);
                        }}
                        className="text-[10px] px-2.5 py-1 bg-purple-600/30 hover:bg-purple-600/50 rounded-lg text-purple-200 font-semibold transition-all"
                      >
                        Reply Privately
                      </button>
                    )}
                    {isAdmin && (
                      <button
                        onClick={() => {
                          handleTogglePin(msg.id, msg.is_pinned);
                          setActiveMsgMenu(null);
                        }}
                        className="text-[10px] px-2.5 py-1 bg-slate-800 hover:bg-slate-700 rounded-lg text-amber-400 font-semibold transition-all"
                      >
                        {msg.is_pinned ? "Unpin" : "Pin"}
                      </button>
                    )}
                    {(isAdmin || isMe) && (
                      <button
                        onClick={() => {
                          handleDeleteMessage(msg.id, msg.sender_email);
                          setActiveMsgMenu(null);
                        }}
                        className="text-[10px] px-2.5 py-1 bg-red-600/25 hover:bg-red-600/40 rounded-lg text-red-300 font-semibold transition-all"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input Form & Image Preview */}
      <div className="p-4 bg-slate-900/95 border-t border-slate-800 relative">
        {/* Mention Dropdown */}
        {showUserDropdown && allUsers.length > 0 && (
          <div className="absolute bottom-20 left-4 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 max-h-40 overflow-y-auto w-64 z-30">
            <p className="text-[10px] text-slate-400 px-2 py-1 uppercase font-bold">
              Mention user:
            </p>
            {allUsers.map((u, i) => (
              <button
                key={i}
                type="button"
                onClick={() => selectUserForMention(u.email)}
                className="w-full text-left px-3 py-1.5 text-xs text-slate-200 hover:bg-slate-800 rounded-lg truncate"
              >
                {u.name || u.email}
              </button>
            ))}
          </div>
        )}

        {/* Selected Image Preview Box */}
        {imagePreview && (
          <div className="max-w-4xl mx-auto mb-3 flex items-center justify-between bg-slate-950 p-2 rounded-xl border border-slate-800">
            <div className="flex items-center gap-3">
              <img
                src={imagePreview}
                alt="Preview"
                className="w-12 h-12 rounded-lg object-cover border border-slate-700"
              />
              <span className="text-xs text-slate-300 truncate max-w-xs">
                {imageFile?.name}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setImageFile(null);
                setImagePreview(null);
              }}
              className="text-xs text-red-400 hover:text-red-300 px-3 py-1 rounded-lg bg-red-500/10 border border-red-500/20"
            >
              Remove
            </button>
          </div>
        )}

        <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto flex items-center gap-2.5">
          <input
            type="text"
            value={text}
            onChange={handleTextChange}
            onKeyDown={(e) => {
              if (e.key === "Escape") setShowUserDropdown(false);
            }}
            placeholder="Type message or @name for private mention..."
            className="flex-1 px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-purple-500 shadow-inner"
          />

          <label
            className="p-3 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer text-xs border border-slate-700 shrink-0 transition-all"
            title="Attach Photo"
          >
            📷
            <input
              type="file"
              accept="image/*"
              onChange={handleImageSelect}
              className="hidden"
            />
          </label>

          <button
            type="submit"
            disabled={uploading || (!text.trim() && !imageFile)}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-red-600 text-white font-bold text-xs shadow-lg shrink-0 transition-all disabled:opacity-50"
          >
            {uploading ? "..." : "Send 🚀"}
          </button>
        </form>
      </div>
    </div>
  );
}