"use client";
import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import Cropper from "react-easy-crop";

export default function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [userRole, setUserRole] = useState("user");
  const [name, setName] = useState("BCA Student");
  const [avatarUrl, setAvatarUrl] = useState(
    "https://api.dicebear.com/7.x/avataaars/svg?seed=Searchify"
  );

  // Edit & Cropper States
  const [isEditing, setIsEditing] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [saving, setSaving] = useState(false);

  // Feedback & Filter States
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);
  const [semFilter, setSemFilter] = useState<"All" | "Semester 3" | "Semester 4">("All");

  const [myMaterials, setMyMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    getProfileData();
  }, []);

  const getProfileData = async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    if (!session) {
      router.push("/login?next=/profile");
      return;
    }

    const currentUser = session.user;
    setUser(currentUser);

    if (
      currentUser.email === "atul114p@gmail.com" ||
      currentUser.email === "theaevogaming@gmail.com" ||
      currentUser.email === "searchifyofficial@gmail.com"
    ) {
      setUserRole("admin");
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", currentUser.id)
      .single();

    if (profile) {
      if (profile.role) setUserRole(profile.role);
      if (profile.name) setName(profile.name);
      if (profile.avatar_url) setAvatarUrl(profile.avatar_url);
    } else {
      setName(currentUser.email?.split("@")[0].toUpperCase() || "USER");
    }

    const { data, error } = await supabase
      .from("materials")
      .select("*")
      .eq("uploaded_by", currentUser.email)
      .order("created_at", { ascending: false });

    if (!error) {
      setMyMaterials(data || []);
    }

    setLoading(false);
  };

  // Sirf Name save karne ke liye (bina DP badle)
  const handleSaveNameOnly = async () => {
    if (!user || !name.trim()) return;
    setSaving(true);
    setMessage(null);

    try {
      const { error } = await supabase.from("profiles").upsert({
        id: user.id,
        email: user.email,
        name: name.trim(),
        avatar_url: avatarUrl,
        role: userRole,
      });

      if (error) throw error;

      setMessage({ type: "success", text: "Name successfully updated! ✅" });
      setIsEditing(false);
    } catch (error: any) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setImageSrc(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const onCropComplete = useCallback((_: any, croppedPixels: any) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const getCroppedImg = async (src: string, pixelCrop: any): Promise<Blob> => {
    const image = new Image();
    image.src = src;
    await new Promise((resolve) => (image.onload = resolve));

    const canvas = document.createElement("canvas");
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext("2d");

    ctx?.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve) => {
      canvas.toBlob((blob) => resolve(blob as Blob), "image/jpeg");
    });
  };

  const handleSaveCroppedImage = async () => {
    if (!imageSrc || !croppedAreaPixels || !user) return;
    setSaving(true);
    setMessage(null);

    try {
      const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
      const fileName = `avatar_${user.id}_${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from("materials")
        .upload(fileName, croppedBlob);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("materials")
        .getPublicUrl(fileName);

      const finalAvatarUrl = urlData.publicUrl;

      const { error: dbError } = await supabase.from("profiles").upsert({
        id: user.id,
        email: user.email,
        name: name.trim(),
        avatar_url: finalAvatarUrl,
        role: userRole,
      });

      if (dbError) throw dbError;

      setAvatarUrl(finalAvatarUrl);
      setImageSrc(null);
      setIsEditing(false);
      setMessage({ type: "success", text: "Profile picture updated! 🎉" });
    } catch (error: any) {
      setMessage({ type: "error", text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePending = async (id: string) => {
    const confirmDelete = window.confirm("Kya tum is pending file ko delete karna chahte ho?");
    if (!confirmDelete) return;

    const { error } = await supabase.from("materials").delete().eq("id", id);
    if (error) {
      setMessage({ type: "error", text: error.message });
    } else {
      setMyMaterials((prev) => prev.filter((item) => item.id !== id));
      setMessage({ type: "success", text: "Material deleted." });
    }
  };

  const approvedCount = myMaterials.filter((m) => m.approved).length;
  const pendingCount = myMaterials.length - approvedCount;

  const filteredMaterials = myMaterials.filter((item) =>
    semFilter === "All" ? true : item.semester === semFilter
  );

  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 p-5 md:p-10 relative overflow-x-hidden">
      {/* Background Glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-40 -right-24 w-72 h-72 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl mx-auto relative z-10">
        {/* Header */}
        <div className="flex flex-wrap justify-between items-center gap-4 mb-6 pb-5 border-b border-slate-800">
          <div>
            <h1 className="text-3xl font-extrabold bg-gradient-to-r from-blue-400 via-purple-400 to-red-500 bg-clip-text text-transparent">
              Profile
            </h1>
            <p className="text-slate-400 text-xs mt-1">
              Manage your account details and Sem 3 / Sem 4 contributions
            </p>
          </div>
          <Link
            href="/"
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs border border-slate-700 transition-all"
          >
            ← Back to Home
          </Link>
        </div>

        {/* Inline Status Banner */}
        {message && (
          <div
            className={`mb-5 p-3 rounded-xl text-xs font-semibold border ${
              message.type === "error"
                ? "bg-red-500/10 text-red-400 border-red-500/30"
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* User Card */}
        {user && (
          <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl mb-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
              <div className="flex items-center gap-5">
                <div className="relative">
                  <img
                    src={avatarUrl}
                    alt="User DP"
                    className="w-20 h-20 rounded-2xl bg-slate-950 border border-slate-700 object-cover shadow-lg"
                  />
                  <button
                    onClick={() => {
                      setIsEditing(!isEditing);
                      setMessage(null);
                    }}
                    className="absolute -bottom-2 -right-2 p-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs shadow-md transition-all"
                    title="Edit Profile"
                  >
                    ✏️
                  </button>
                </div>

                <div>
                  <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-300 border border-purple-500/30 uppercase">
                    {userRole} Account
                  </span>
                  <h2 className="text-xl font-bold mt-2 text-slate-100">{name}</h2>
                  <p className="text-xs text-slate-400 mt-0.5">{user.email}</p>
                </div>
              </div>

              {/* Mini Stats Grid */}
              <div className="grid grid-cols-3 gap-2.5 w-full md:w-auto">
                <div className="text-center bg-slate-950/70 px-4 py-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 font-semibold">Total</p>
                  <p className="text-xl font-black text-blue-400">{myMaterials.length}</p>
                </div>
                <div className="text-center bg-slate-950/70 px-4 py-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 font-semibold">Approved</p>
                  <p className="text-xl font-black text-emerald-400">{approvedCount}</p>
                </div>
                <div className="text-center bg-slate-950/70 px-4 py-3 rounded-xl border border-slate-800">
                  <p className="text-[10px] text-slate-400 font-semibold">Pending</p>
                  <p className="text-xl font-black text-amber-400">{pendingCount}</p>
                </div>
              </div>
            </div>

            {/* Edit Profile Section */}
            {isEditing && (
              <div className="mt-6 pt-6 border-t border-slate-800 space-y-4">
                <h3 className="text-sm font-bold text-slate-200">Edit Name & DP</h3>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 mb-2">
                    Select New Profile Picture (Optional)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="w-full text-xs text-slate-400 file:mr-4 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-500 cursor-pointer"
                  />
                </div>

                {/* WhatsApp Style Cropper */}
                {imageSrc ? (
                  <div className="space-y-4">
                    <div className="relative w-full h-64 bg-black rounded-xl overflow-hidden border border-slate-800">
                      <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        aspect={1}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onCropComplete={onCropComplete}
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-slate-400 mb-1">
                        Zoom Slider
                      </label>
                      <input
                        type="range"
                        min={1}
                        max={3}
                        step={0.1}
                        value={zoom}
                        onChange={(e) => setZoom(Number(e.target.value))}
                        className="w-full accent-purple-500 cursor-pointer"
                      />
                    </div>

                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setImageSrc(null)}
                        className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                      >
                        Cancel Crop
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveCroppedImage}
                        disabled={saving}
                        className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-semibold shadow-lg disabled:opacity-60"
                      >
                        {saving ? "Saving..." : "Crop & Save DP"}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2 justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold"
                    >
                      Close
                    </button>
                    <button
                      type="button"
                      onClick={handleSaveNameOnly}
                      disabled={saving}
                      className="px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold shadow-lg disabled:opacity-60"
                    >
                      {saving ? "Saving..." : "Save Name"}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* My Uploads Header + Semester Filter */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 className="text-lg font-semibold text-slate-200">
            Your Uploaded Materials ({filteredMaterials.length})
          </h3>

          <div className="flex gap-1.5 bg-slate-900 p-1 rounded-xl border border-slate-800">
            {(["All", "Semester 3", "Semester 4"] as const).map((sem) => (
              <button
                key={sem}
                onClick={() => setSemFilter(sem)}
                className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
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

        {loading ? (
          <p className="text-slate-500 text-center py-10 text-sm">Loading your profile data...</p>
        ) : filteredMaterials.length === 0 ? (
          <div className="text-center py-14 bg-slate-900/50 rounded-2xl border border-slate-800/80">
            <p className="text-slate-400 text-sm">
              {semFilter === "All"
                ? "You haven't uploaded any study materials yet."
                : `No uploads found for ${semFilter}.`}
            </p>
            <Link
              href="/upload"
              className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 text-white text-xs font-bold"
            >
              Upload Now 🚀
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredMaterials.map((item) => (
              <div
                key={item.id}
                className="bg-slate-900/90 border border-slate-800 p-5 rounded-2xl shadow-lg flex flex-col justify-between"
              >
                <div>
                  <div className="flex justify-between items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20">
                      {item.subject}
                    </span>
                    {item.approved ? (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                        Approved
                      </span>
                    ) : (
                      <span className="text-[10px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-semibold">
                        Pending
                      </span>
                    )}
                  </div>
                  <h4 className="text-base font-bold mt-3 text-slate-100">{item.title}</h4>
                  <p className="text-[11px] text-slate-400 mt-1">Semester: {item.semester}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center">
                  <span className="text-[10px] text-slate-500">
                    {new Date(item.created_at).toLocaleDateString()}
                  </span>
                  <div className="flex items-center gap-3">
                    {!item.approved && (
                      <button
                        onClick={() => handleDeletePending(item.id)}
                        className="text-[11px] text-red-400 hover:text-red-300 font-semibold"
                      >
                        Delete
                      </button>
                    )}
                    <a
                      href={item.file_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-purple-300 font-semibold hover:underline"
                    >
                      View File →
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}