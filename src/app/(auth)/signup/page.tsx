"use client";

import React, { Suspense, useState, useMemo } from "react";
import Link from "next/link";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile,
  signOut,
} from "firebase/auth";
import { auth, db, isFirebaseConfigured } from "@/lib/firebase";
import { doc, setDoc, getDoc } from "firebase/firestore";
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
  User,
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

function computePasswordStrength(pw: string): {
  score: number;
  label: string;
} {
  if (!pw) return { score: 0, label: "Min. 6 characters" };
  let score = 1;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw) && pw.length >= 10) score += 1;
  const labels = ["", "Weak", "Fair", "Strong", "Very strong"];
  return { score, label: labels[score] };
}

function SignupForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/dashboard";

  const [name, setName] = useState("");
  const [email, setEmail] = useState(() => searchParams.get("email") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [existingModal, setExistingModal] = useState<{
    email: string;
    idToken?: string;
  } | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const pwStrength = useMemo(() => computePasswordStrength(password), [password]);

  const handleEmailSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFirebaseConfigured || !auth || !db) {
      toast.error(
        "Registration is temporarily unavailable. Please try again later."
      );
      return;
    }
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );
      const user = userCredential.user;

      await updateProfile(user, { displayName: name });

      const isAdmin = isAdminEmail(user.email || email);
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        displayName: name,
        fullName: name,
        email: user.email || email,
        role: isAdmin ? "tutor" : "student",
        onboardingComplete: isAdmin,
        createdAt: new Date().toISOString(),
      });

      const idToken = await user.getIdToken();
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      toast.success(
        isAdmin
          ? "Instructor/Admin account created!"
          : "Student account created successfully!"
      );
      router.push(isAdmin ? "/dashboard" : "/onboarding");
    } catch (err: unknown) {
      const rawMsg = err instanceof Error ? err.message : "";
      const code = (err as { code?: string })?.code || "";
      if (
        code === "auth/email-already-in-use" ||
        rawMsg.includes("email-already-in-use")
      ) {
        setExistingModal({ email });
      } else {
        toast.error(getCleanErrorMessage(err, "Failed to create account"));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    if (!isFirebaseConfigured || !auth || !db) {
      toast.error(
        "Registration is temporarily unavailable. Please try again later."
      );
      return;
    }
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userDoc = await getDoc(doc(db, "users", user.uid));
      if (userDoc.exists()) {
        const idToken = await user.getIdToken();
        setExistingModal({
          email: user.email || "",
          idToken,
        });
        return;
      }

      const isAdmin = isAdminEmail(user.email);
      await setDoc(
        doc(db, "users", user.uid),
        {
          uid: user.uid,
          displayName: user.displayName || (isAdmin ? "Instructor" : "Student"),
          fullName: user.displayName || (isAdmin ? "Instructor" : "Student"),
          email: user.email,
          role: isAdmin ? "tutor" : "student",
          onboardingComplete: isAdmin,
          createdAt: new Date().toISOString(),
        },
        { merge: true }
      );

      const idToken = await user.getIdToken();
      await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });

      toast.success("Signed in with Google!");
      router.push(isAdmin ? "/dashboard" : "/onboarding");
    } catch (err: unknown) {
      toast.error(getCleanErrorMessage(err, "Failed to sign up with Google"));
    } finally {
      setLoading(false);
    }
  };

  const handleDirectLogin = async () => {
    if (!existingModal) return;
    setLoggingIn(true);
    try {
      if (existingModal.idToken) {
        await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ idToken: existingModal.idToken }),
        });
        toast.success("Welcome back! Logged in successfully.");
        setExistingModal(null);
        router.push(redirectPath);
      } else {
        setExistingModal(null);
        router.push(`/login?email=${encodeURIComponent(existingModal.email)}`);
      }
    } catch (err) {
      toast.error(getCleanErrorMessage(err, "Failed to log in"));
    } finally {
      setLoggingIn(false);
    }
  };

  const handleCancelExisting = async () => {
    if (existingModal?.idToken && auth) {
      await signOut(auth);
    }
    setExistingModal(null);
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
          Step 1 · Free 30-Min Trial
        </p>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#060f26] tracking-tight">
          Create student account
        </h1>
        <p className="text-xs sm:text-sm text-[#556987] leading-relaxed">
          Book your first private 1-on-1 language lesson in under two minutes.
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleEmailSignup}
        className="space-y-4"
        aria-label="Sign up registration form"
      >
        <div>
          <label
            htmlFor="signup-name"
            className="block text-xs font-semibold text-[#060f26] mb-1.5"
          >
            Full Name
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#7c8fa8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signup-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#dce6f8] bg-[#f8fbff] focus:bg-white text-sm text-[#060f26] placeholder:text-[#94a3b8] outline-none focus:border-[#0040c1] transition-colors"
              placeholder="Amara Okafor"
              required
              autoComplete="name"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="signup-email"
            className="block text-xs font-semibold text-[#060f26] mb-1.5"
          >
            Email address
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#7c8fa8] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="signup-email"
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
              htmlFor="signup-password"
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
              id="signup-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#dce6f8] bg-[#f8fbff] focus:bg-white text-sm text-[#060f26] placeholder:text-[#94a3b8] outline-none focus:border-[#0040c1] transition-colors"
              placeholder="••••••••"
              required
              minLength={6}
              autoComplete="new-password"
            />
          </div>

          {/* Live 4-Segment Password Strength Meter */}
          <div className="mt-2 flex items-center justify-between gap-3">
            <div className="grid grid-cols-4 gap-1.5 flex-1">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`h-1.5 rounded-full transition-colors duration-200 ${
                    pwStrength.score >= step
                      ? pwStrength.score >= 3
                        ? "bg-[#0040c1]"
                        : "bg-amber-400"
                      : "bg-[#e6eefb]"
                  }`}
                />
              ))}
            </div>
            <span
              data-testid="password-strength-label"
              className="font-mono text-[10px] text-[#6d7f9c] shrink-0"
            >
              {pwStrength.label}
            </span>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 px-5 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>{loading ? "Creating account..." : "Continue to Setup"}</span>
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
        onClick={handleGoogleSignup}
        disabled={loading}
        className="w-full py-3 px-4 rounded-xl bg-[#f6f9ff] hover:bg-[#eaf1ff] border border-[#dce6f8] text-[#060f26] text-xs sm:text-sm font-semibold flex items-center justify-center gap-2.5 transition-colors disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer"
        aria-label="Sign up with Google account"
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
        <span>Sign up with Google</span>
      </button>

      {/* Switch to Log in */}
      <p className="text-center text-xs text-[#556987] pt-2 border-t border-[#eff4fc]">
        Already have an account?{" "}
        <Link
          href="/login"
          className="text-[#0040c1] font-semibold hover:underline"
        >
          Sign in
        </Link>
      </p>

      {/* Existing Account Modal */}
      <AnimatePresence>
        {existingModal && (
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
                  Existing Profile Found
                </p>
                <h3 className="font-heading text-xl font-bold text-[#060f26] mt-1">
                  Sign in to your account?
                </h3>
                <p className="text-xs text-[#556987] mt-1.5 leading-relaxed">
                  An account for{" "}
                  <strong className="text-[#060f26]">
                    {existingModal.email}
                  </strong>{" "}
                  is already registered on Cubicle. Sign in now?
                </p>
              </div>

              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={handleDirectLogin}
                  disabled={loggingIn}
                  className="w-full py-3 rounded-xl bg-[#0040c1] hover:bg-[#00349e] text-white text-xs font-semibold disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {loggingIn ? "Signing in..." : "Sign In Now"}
                </button>
                <button
                  type="button"
                  onClick={handleCancelExisting}
                  disabled={loggingIn}
                  className="w-full py-2.5 rounded-xl border border-[#dce6f8] hover:bg-[#f6f9ff] text-[#556987] text-xs font-semibold transition-colors cursor-pointer"
                >
                  Use Different Email
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="bg-white p-8 rounded-[28px] border border-[#dce6f8] min-h-[360px] flex items-center justify-center text-xs text-[#6d7f9c]">
          Loading registration...
        </div>
      }
    >
      <SignupForm />
    </Suspense>
  );
}
