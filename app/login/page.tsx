"use client";
import { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type AuthMode = "login" | "signup" | "forgot";

function LoginForm() {
  const [mode, setMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "error" | "success"; text: string } | null>(null);

  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/";

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push(nextPath);
    });
  }, [router, nextPath]);

  const getPasswordStrength = (pwd: string) => {
    if (!pwd) return { label: "", color: "", width: "0%" };
    if (pwd.length < 6) return { label: "Weak", color: "bg-red-500", width: "33%" };
    if (pwd.length >= 6 && /[0-9]/.test(pwd) && /[A-Z]/.test(pwd)) {
      return { label: "Strong", color: "bg-emerald-500", width: "100%" };
    }
    return { label: "Medium", color: "bg-amber-500", width: "66%" };
  };

  const strength = getPasswordStrength(password);

  const switchMode = (newMode: AuthMode) => {
    setMode(newMode);
    setMessage(null);
    setConfirmPassword("");
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}${nextPath}`,
      },
    });
    if (error) {
      setMessage({ type: "error", text: error.message });
      setGoogleLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    if (mode === "forgot") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login`,
      });
      if (error) {
        setMessage({ type: "error", text: error.message });
      } else {
        setMessage({
          type: "success",
          text: "Password reset link bhej diya hai! Apna email check karo.",
        });
      }
      setLoading(false);
      return;
    }

    if (mode === "signup") {
      if (password.length < 6) {
        setMessage({ type: "error", text: "Password kam se kam 6 characters ka hona chahiye." });
        setLoading(false);
        return;
      }
      if (password !== confirmPassword) {
        setMessage({ type: "error", text: "Passwords match nahi kar rahe." });
        setLoading(false);
        return;
      }

      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage({ type: "error", text: error.message });
      } else {
        setMessage({
          type: "success",
          text: "Registration successful! 🎉 Ab tum login kar sakte ho.",
        });
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      }
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage({ type: "error", text: error.message });
      } else {
        router.push(nextPath);
      }
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#070612] text-slate-100 flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute -top-24 -left-24 w-72 h-72 bg-blue-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-72 h-72 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />

      <div className="bg-slate-900/90 p-7 sm:p-8 rounded-3xl border border-slate-800 w-full max-w-md shadow-2xl backdrop-blur-xl relative z-10">
        <Link
          href="/"
          className="inline-block text-[11px] font-semibold text-slate-400 hover:text-purple-300 transition-colors mb-4"
        >
          ← Back to Searchify
        </Link>

        <div className="text-center mb-6">
          <span className="px-3 py-1 rounded-full text-[10px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20 uppercase tracking-wider">
            Searchify Hub 🚀
          </span>
          <h1 className="text-2xl font-extrabold mt-3 bg-gradient-to-r from-blue-400 via-purple-400 to-red-500 bg-clip-text text-transparent">
            {mode === "signup"
              ? "Create Account"
              : mode === "forgot"
              ? "Reset Password"
              : "Welcome Back"}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {mode === "signup"
              ? "Sign up to access BCA Sem 3 & Sem 4 materials"
              : mode === "forgot"
              ? "Enter your email to get a reset link"
              : "Login to continue your studies"}
          </p>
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

        {/* Google One-Tap Login (Login & Signup only) */}
        {mode !== "forgot" && (
          <>
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={googleLoading}
              className="w-full py-3 rounded-2xl bg-slate-950 hover:bg-slate-800/80 border border-slate-700 text-xs font-bold text-slate-200 flex items-center justify-center gap-2.5 transition-all disabled:opacity-60"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#EA4335"
                  d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.7 14.8.7 12 .7 7.4.7 3.4 3.4 1.5 7.3l3.7 2.9C6.1 7.1 8.8 5 12 5z"
                />
                <path
                  fill="#4285F4"
                  d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.2 14.8c-.2-.8-.4-1.8-.4-2.8s.1-1.9.4-2.8L1.5 6.3C.5 8.1 0 10 0 12s.5 3.9 1.5 5.7l3.7-2.9z"
                />
                <path
                  fill="#34A853"
                  d="M12 23.3c3.2 0 6-1.1 8-2.9l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.2 0-5.9-2.1-6.8-5.1L1.5 16.5C3.4 20.6 7.4 23.3 12 23.3z"
                />
              </svg>
              {googleLoading ? "Connecting..." : "Continue with Google"}
            </button>

            <div className="flex items-center gap-3 my-4">
              <div className="flex-1 h-px bg-slate-800" />
              <span className="text-[10px] font-semibold text-slate-500 uppercase">or</span>
              <div className="flex-1 h-px bg-slate-800" />
            </div>
          </>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 mb-1">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500 transition-all shadow-inner"
            />
          </div>

          {mode !== "forgot" && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-400">
                  Password
                </label>
                {mode === "login" && (
                  <button
                    type="button"
                    onClick={() => switchMode("forgot")}
                    className="text-[11px] font-semibold text-purple-400 hover:text-purple-300"
                  >
                    Forgot password?
                  </button>
                )}
              </div>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full px-4 py-3 pr-14 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500 transition-all shadow-inner"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white text-xs px-1.5 py-1"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              {/* Password Strength Bar (Signup only) */}
              {mode === "signup" && password && (
                <div className="mt-2">
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all duration-300 ${strength.color}`}
                      style={{ width: strength.width }}
                    />
                  </div>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Strength: <span className="font-semibold text-slate-200">{strength.label}</span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Confirm Password (Signup only) */}
          {mode === "signup" && (
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1">
                Confirm Password
              </label>
              <input
                type={showPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full px-4 py-3 rounded-2xl bg-slate-950 border border-slate-800 text-sm text-white focus:outline-none focus:border-purple-500 transition-all shadow-inner"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-purple-600 to-red-600 text-white font-bold text-sm shadow-lg transition-all hover:scale-[1.02] disabled:opacity-60"
          >
            {loading
              ? "Processing..."
              : mode === "signup"
              ? "Sign Up 🚀"
              : mode === "forgot"
              ? "Send Reset Link"
              : "Login 🔓"}
          </button>
        </form>

        <div className="text-center mt-6">
          {mode === "forgot" ? (
            <button
              onClick={() => switchMode("login")}
              className="text-xs text-slate-400 hover:text-purple-300 transition-all font-medium"
            >
              ← Back to Login
            </button>
          ) : (
            <button
              onClick={() => switchMode(mode === "signup" ? "login" : "signup")}
              className="text-xs text-slate-400 hover:text-purple-300 transition-all font-medium"
            >
              {mode === "signup"
                ? "Already have an account? Login here"
                : "Don't have an account? Sign Up"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#070612] text-purple-300 flex items-center justify-center text-sm">
          Loading...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}