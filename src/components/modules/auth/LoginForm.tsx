"use client";

import GoogleLoginButton from "@/components/modules/auth/GoogleLoginButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { loginUser } from "@/services/auth/loginUser";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type Step = "IDENTIFIER" | "PASSWORD" | "OTP";

const DEMO_ACCOUNTS = [
  { label: "Admin", email: "admin@easyness.store", password: "Password123!" },
  { label: "Seller", email: "seller@easyness.store", password: "Password123!" },
  { label: "Customer", email: "customer@easyness.store", password: "Password123!" },
];

export default function LoginForm() {
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect") || "";

  const [step, setStep] = useState<Step>("IDENTIFIER");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setInterval(() => {
      setResendCooldown((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendCooldown]);

  const fillDemo = (email: string, pwd: string) => {
    setIdentifier(email);
    setPassword(pwd);
    setError("");
    setInfoMessage("");
    setStep("PASSWORD");
    toast.info(`Filled ${email} credentials — click Sign In to continue`);
  };

  const handleOtpChange = (index: number, value: string) => {
    const clean = value.replace(/\D/g, "");
    if (clean.length > 1) return;

    const next = [...otp];
    next[index] = clean;
    setOtp(next);

    if (clean && index < 5) {
      document.getElementById(`otp-${index + 1}`)?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pasted) return;

    const next = ["", "", "", "", "", ""];
    pasted.split("").forEach((char, idx) => {
      next[idx] = char;
    });
    setOtp(next);

    const lastIdx = Math.min(pasted.length - 1, 5);
    document.getElementById(`otp-${lastIdx}`)?.focus();
  };

  const requestEmailOtp = async () => {
    const email = identifier.trim().toLowerCase();
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address first");
      return;
    }

    setLoading(true);
    setError("");
    setInfoMessage("");

    try {
      const formData = new FormData();
      formData.set("step", "REQUEST_OTP");
      formData.set("identifier", email);
      if (redirect) formData.set("redirect", redirect);

      const res = await loginUser(null, formData);
      if (res?.nextStep === "OTP") {
        setStep("OTP");
        setOtp(["", "", "", "", "", ""]);
        setResendCooldown(60);
        setInfoMessage(
          res.message || `We sent a 6-digit verification code to ${email}`,
        );
        toast.success(`Verification code sent to ${email}`);
      } else if (res?.success === false) {
        setError(res.message || "Could not send verification code");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setInfoMessage("");

    try {
      const formData = new FormData();
      formData.set("step", step);
      formData.set("identifier", identifier.trim().toLowerCase());
      if (step === "PASSWORD") formData.set("password", password);
      if (step === "OTP") formData.set("otp", otp.join(""));
      if (redirect) formData.set("redirect", redirect);

      const result = await loginUser(null, formData);

      if (result?.nextStep) {
        setStep(result.nextStep);
        if (result.nextStep === "OTP") {
          setOtp(["", "", "", "", "", ""]);
          setResendCooldown(60);
          setInfoMessage(
            result.message ||
              `We sent a 6-digit verification code to ${identifier.trim()}`,
          );
          toast.success(`Verification code sent to ${identifier.trim()}`);
        }
        return;
      }

      if (result?.success === false) {
        setError(result.message || "Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-lg lg:grid-cols-12">
      {/* Left Bright Brand Panel */}
      <div className="hidden flex-col justify-between border-r border-border bg-primary-soft p-10 text-foreground lg:col-span-5 lg:flex">
        <div>
          <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Welcome Back
          </span>
          <h2 className="font-editorial mt-4 text-3xl font-bold leading-snug text-foreground">
            Sign in to your Easyness account.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
            Sign in seamlessly with Google, verify your email with a one-time
            code, or use your password to track orders and manage your shop.
          </p>
        </div>

        <div className="rounded-2xl border border-primary/15 bg-card p-5 shadow-sm">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
            <KeyRound className="h-3.5 w-3.5" />
            Quick Demo Access
          </div>
          <p className="mt-1 text-xs text-ink-secondary">
            Select a role below to sign in with a sample account:
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.label}
                type="button"
                onClick={() => fillDemo(acc.email, acc.password)}
                className="rounded-full border border-primary/30 bg-primary-soft px-3.5 py-1 text-xs font-semibold text-primary transition hover:bg-primary hover:text-primary-foreground cursor-pointer"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Form Panel */}
      <div className="p-5 sm:p-8 lg:col-span-7 lg:p-10">
        {step !== "IDENTIFIER" && (
          <button
            type="button"
            onClick={() => {
              setError("");
              setInfoMessage("");
              setStep("IDENTIFIER");
            }}
            className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary transition hover:text-primary cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Change Email
          </button>
        )}

        <div className="mb-6">
          <h1 className="font-editorial text-2xl font-semibold text-foreground sm:text-3xl">
            {step === "IDENTIFIER" && "Sign In"}
            {step === "PASSWORD" && "Enter Your Password"}
            {step === "OTP" && "Verify Your Email"}
          </h1>
          <p className="mt-1 text-sm text-ink-secondary">
            {step === "IDENTIFIER" && (
              <>
                New to Easyness?{" "}
                <Link
                  href="/register"
                  className="font-semibold text-primary hover:underline"
                >
                  Create an account
                </Link>
              </>
            )}
            {step === "PASSWORD" && `Continuing as ${identifier}`}
            {step === "OTP" &&
              `Enter the 6-digit verification code sent to ${identifier}`}
          </p>
        </div>

        {/* Google Login (Elumpu style — prominent on first step) */}
        {step === "IDENTIFIER" && (
          <>
            <GoogleLoginButton redirect={redirect || undefined} />

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-border" />
              <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                or continue with email
              </span>
              <div className="h-px flex-1 bg-border" />
            </div>
          </>
        )}

        {error && (
          <div className="mb-4 rounded-xl border border-destructive/20 bg-destructive-soft px-4 py-3 text-sm text-destructive">
            {error}
          </div>
        )}

        {infoMessage && (
          <div className="mb-4 rounded-xl border border-primary/20 bg-primary-soft px-4 py-3 text-xs font-medium text-primary">
            {infoMessage}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Step 1: Email Identifier */}
          {step === "IDENTIFIER" && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                Email Address
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="email"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                  required
                  autoFocus
                />
              </div>
              <p className="mt-1.5 text-xs text-muted-foreground">
                We&apos;ll send a 6-digit verification OTP to your email or ask
                for your password if set.
              </p>
            </div>
          )}

          {/* Step 2: Password */}
          {step === "PASSWORD" && (
            <div className="space-y-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  Password
                </label>
                <div className="relative">
                  <Lock className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="pr-10 pl-10"
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={loading}
                  onClick={requestEmailOtp}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer disabled:opacity-50"
                >
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verify with Email OTP instead
                </button>
              </div>
            </div>
          )}

          {/* Step 3: 6-Digit Email OTP */}
          {step === "OTP" && (
            <div className="space-y-4">
              <div className="flex flex-col items-center text-center">
                <div className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-primary-soft text-primary">
                  <ShieldCheck className="h-6 w-6" />
                </div>
                <label className="text-xs font-semibold uppercase tracking-wider text-ink-secondary">
                  6-Digit Verification Code
                </label>
              </div>

              <div className="flex justify-center gap-2 sm:gap-2.5">
                {otp.map((digit, index) => (
                  <input
                    key={index}
                    id={`otp-${index}`}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(index, e.target.value)}
                    onPaste={handleOtpPaste}
                    onKeyDown={(e) => {
                      if (e.key === "Backspace" && !digit && index > 0) {
                        document.getElementById(`otp-${index - 1}`)?.focus();
                      }
                    }}
                    className="h-12 w-10 rounded-xl border border-border-strong bg-secondary/40 text-center text-lg font-bold text-foreground transition focus:border-primary focus:bg-card focus:outline-none focus:ring-2 focus:ring-primary/20 sm:h-13 sm:w-12"
                    required
                    autoFocus={index === 0}
                  />
                ))}
              </div>

              <div className="text-center">
                <button
                  type="button"
                  disabled={loading || resendCooldown > 0}
                  onClick={requestEmailOtp}
                  className="text-xs font-semibold text-primary hover:underline disabled:text-muted-foreground disabled:no-underline cursor-pointer disabled:cursor-not-allowed"
                >
                  {resendCooldown > 0
                    ? `Resend code in ${resendCooldown}s`
                    : "Didn't receive a code? Resend OTP"}
                </button>
              </div>
            </div>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full rounded-xl"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {step === "OTP" ? "Verifying..." : "Please wait..."}
              </>
            ) : (
              <>
                <span>
                  {step === "IDENTIFIER" && "Continue"}
                  {step === "PASSWORD" && "Sign In"}
                  {step === "OTP" && "Verify & Sign In"}
                </span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>

          {step === "IDENTIFIER" && (
            <Button
              type="button"
              variant="outline"
              size="lg"
              className="w-full rounded-xl"
              disabled={loading}
              onClick={requestEmailOtp}
            >
              <ShieldCheck className="h-4 w-4 text-primary" />
              Send Email OTP Code
            </Button>
          )}
        </form>

        {/* Mobile Quick Demo Fill */}
        <div className="mt-5 rounded-xl bg-secondary/70 p-3.5 lg:hidden">
          <p className="text-xs font-semibold text-foreground">
            Quick Demo Fill:
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {DEMO_ACCOUNTS.map((acc) => (
              <button
                key={acc.label}
                type="button"
                onClick={() => fillDemo(acc.email, acc.password)}
                className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-primary cursor-pointer"
              >
                {acc.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
