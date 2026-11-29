"use client";

import React, { useState, Suspense } from "react";
import Link from "next/link";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from "firebase/auth";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { motion, AnimatePresence } from "motion/react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  Mail,
  Sparkles,
} from "lucide-react";
import { getCleanErrorMessage } from "@/lib/firebaseErrors";
import Logo from "@/components/ui/Logo";

const isAdminEmail = (emailStr?: string | null) => {
  if (!emailStr) return false;
  const adminEmails = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return adminEmails.includes(emailStr.trim().toLowerCase());
};

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/dashboard";

  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [unregisteredModal, setUnregisteredModal] = useState<{
    uid: string;
    email: string;
    displayName: string;
    idToken: string;
  } | null>(null);
  const [registering, setRegistering] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !auth || !db) {
      toast.error(
        "Sign-in is temporarily unavailable. Please try again later."
      );
      return;
    }
    setLoading(true);
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await result.user.getIdToken();
      const userEmail = result.user.email || email;

      const userDoc = await getDoc(doc(db, "users", result.user.uid));
      if (!userDoc.exists()) {
        if (isAdminEmail(userEmail)) {
          await setDoc(
            doc(db, "users", result.user.uid),
            {
              uid: result.user.uid,
              displayName: result.user.displayName || userEmail.split("@")[0],
              fullName: result.user.displayName || userEmail.split("@")[0],
              email: userEmail,
              role: "tutor",
              onboardingComplete: true,
              createdAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } else {
          setUnregisteredModal({
            uid: result.user.uid,
            email: userEmail,
            displayName: result.user.displayName || "Student",
            idToken,
          });
          return;
        }
      }

      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      toast.success("Welcome back!");
      router.push(redirectPath);
    } catch (err: unknown) {
      toast.error(getCleanErrorMessage(err, "Failed to log in"));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    if (!isFirebaseConfigured || !auth || !db) {
      toast.error(
        "Sign-in is temporarily unavailable. Please try again later."
      );
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const idToken = await result.user.getIdToken();
      const userEmail = result.user.email || "";

      const userDoc = await getDoc(doc(db, "users", result.user.uid));
      if (!userDoc.exists()) {
        if (isAdminEmail(userEmail)) {
          await setDoc(
            doc(db, "users", result.user.uid),
            {
              uid: result.user.uid,
              displayName: result.user.displayName || userEmail.split("@")[0],
              fullName: result.user.displayName || userEmail.split("@")[0],
              email: userEmail,
              role: "tutor",
              onboardingComplete: true,
              createdAt: new Date().toISOString(),
            },
            { merge: true }
          );
        } else {
          setUnregisteredModal({
            uid: result.user.uid,
            email: userEmail,
            displayName: result.user.displayName || "Student",
            idToken,
          });
          return;
        }
      }

      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        console.error("Server Login Error Details:", errorData);
        throw new Error(
          errorData.details ||
            errorData.error ||
            "Server failed to create session."
        );
      }

      toast.success("Logged in with Google!");
      router.push(redirectPath);
    } catch (err: unknown) {
      console.error("Login exception:", err);
      toast.error(getCleanErrorMessage(err, "Failed to log in with Google"));
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterUnregistered = async () => {
    if (!unregisteredModal) return;
    setRegistering(true);
    try {
      const isAdmin = isAdminEmail(unregisteredModal.email);
      await setDoc(
        doc(db, "users", unregisteredModal.uid),
        {
          uid: unregisteredModal.uid,
          displayName: unregisteredModal.displayName,
          fullName: unregisteredModal.displayName,
          email: unregisteredModal.email,
          role: isAdmin ? "tutor" : "student",
          onboardingComplete: isAdmin,
          createdAt: new Date().toISOString(),
        },
        { merge: true }
      );

      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken: unregisteredModal.idToken }),
      });

      toast.success("Account created successfully! Welcome to Cubicle.");
      setUnregisteredModal(null);
      router.push(isAdmin ? "/dashboard" : "/onboarding");
    } catch (err) {
      toast.error(getCleanErrorMessage(err, "Failed to create account"));
    } finally {
      setRegistering(false);
    }
  };

  const handleCancelUnregistered = async () => {
    if (auth) {
      await signOut(auth);
    }
    setUnregisteredModal(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
      className="bg-white border border-[#dce6f8] p-7 sm:p-9 rounded-[28px] relative z-10 space-y-6"
    >
      {/* Header */}
      <div className="space-y-2">
        <div className="mb-3 lg:hidden">
          <Logo variant="blue" size={26} />
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-[#0040c1]">
          Sign In
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#060f26] tracking-tight">
          Welcome back
        </h1>
        <p className="text-xs sm:text-sm text-[#556987] leading-relaxed">
          Enter your email and password to view your lessons, messages, and study materials.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleEmailLogin}
        className="space-y-4"
        aria-label="Log in form"
      >
        <div>
          <label
            htmlFor="login-email"
            className="block text-xs font-semibold text-[#060f26] mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#7c8fa8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#dce6f8] bg-[#f8fbff] focus:bg-white text-sm text-[#060f26] placeholder:text-[#94a3b8] outline-none focus:border-[#0040c1] transition-colors"
              placeholder="you@example.com"
              required
              autoComplete="email"
            />
          </div>
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label
              htmlFor="login-password"
              className="block text-xs font-semibold text-[#060f26]"
            >
              Password
            </label>
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#0040c1] hover:underline cursor-pointer"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Hide</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Show</span>
                </>
              )}
            </button>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#7c8fa8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#dce6f8] bg-[#f8fbff] focus:bg-white text-sm text-[#060f26] placeholder:text-[#94a3b8] outline-none focus:border-[#0040c1] transition-colors"
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{loading ? "Signing in..." : "Sign in"}</span>
          {!loading && <ArrowRight className="w-4 h-4" />}
        </button>
      </form>

      {/* Divider */}
      <div className="flex items-center gap-3">
        <div className="flex-1 h-px bg-[#e6eefb]" />
        <span className="font-mono text-[10px] text-[#7c8fa8] uppercase tracking-[0.16em]">
          Or continue with
        </span>
        <div className="flex-1 h-px bg-[#e6eefb]" />
      </div>

      {/* Google Button */}
      <button
        type="button"
        onClick={handleGoogleLogin}
        disabled={loading}
        className="w-full py-3 px-4 rounded-xl bg-[#f6f9ff] hover:bg-[#eaf1ff] border border-[#dce6f8] text-[#060f26] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
        aria-label="Log in with Google account"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        <span>Continue with Google</span>
      </button>

      {/* Switch to Sign up */}
      <div className="pt-2 border-t border-[#eff4fc]">
        <p className="text-center text-xs text-[#556987]">
          New to Cubicle?{" "}
          <Link
            href="/signup"
            className="text-[#0040c1] font-semibold hover:underline"
          >
            Create free student account
          </Link>
        </p>
      </div>

      {/* Unregistered Account Modal */}
      <AnimatePresence>
        {unregisteredModal && (
          <div className="fixed inset-0 z-50 bg-[#060f26]/55 backdrop-blur-xs flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              className="bg-white border border-[#dce6f8] rounded-[26px] p-6 sm:p-8 max-w-md w-full space-y-5"
            >
              <div className="w-11 h-11 rounded-xl bg-[#eef4ff] text-[#0040c1] flex items-center justify-center">
                <Sparkles className="w-5 h-5" />
              </div>

              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#0040c1]">
                  New Account
                </p>
                <h3 className="font-heading text-xl font-bold text-[#060f26] mt-1">
                  Create a student profile?
                </h3>
                <p className="text-xs text-[#556987] mt-1.5 leading-relaxed">
                  No registered Cubicle account was found for{" "}
                  <strong className="text-[#060f26]">
                    {unregisteredModal.email}
                  </strong>
                  . Create a new student profile with this address now?
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleRegisterUnregistered}
                  disabled={registering}
                  className="w-full py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {registering
                    ? "Creating Account..."
                    : "Create Account & Continue"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelUnregistered}
                  disabled={registering}
                  className="w-full py-2.5 rounded-xl border border-[#dce6f8] hover:bg-[#f6f9ff] text-[#556987] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Use Different Account
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white p-8 rounded-[28px] border border-[#dce6f8] min-h-[360px] flex items-center justify-center text-xs text-[#6d7f9c]">
          Loading sign in...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
