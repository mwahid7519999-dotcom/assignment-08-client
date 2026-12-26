"use client";

import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "../Lib/auth-client"; 
import toast from "react-hot-toast";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectPath = searchParams.get("redirect") || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false); 

  useEffect(() => {
    document.title = "BookNook | Login";
  }, []);

  const isBusy = loading || googleLoading; 

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { error: signInError } = await signIn.email({ email, password });

      if (signInError) {
        const msg = signInError.message || "Invalid email or password";
        setError(msg);
        toast.error(msg);
        return;
      }

      toast.success("Welcome back to BookNook!");
      router.push(redirectPath);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await signIn.social({
        provider: "google",
        callbackURL: redirectPath,
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Google sign-in failed";
      toast.error(msg);
      setGoogleLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-14 p-8 bg-base-100 border border-base-200 rounded-xl shadow-sm">
      <h1 className="text-3xl font-bold text-primary text-center mb-6">
        Login to BookNook
      </h1>

      <form onSubmit={handleLogin} className="space-y-4">
        <div>
          <label className="label font-medium text-sm">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="reader@example.com"
            disabled={isBusy}
            className="input input-bordered w-full"
          />
        </div>

        <div>
          <label className="label font-medium text-sm">Password</label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={isBusy}
              className="input input-bordered w-full pr-12"
            />
            {/* ✅ Show / Hide Password Toggle */}
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute inset-y-0 right-3 flex items-center text-base-content/60 hover:text-primary"
            >
              {showPassword ? (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 3l18 18M10.584 10.587a2 2 0 002.828 2.83M9.363 5.365A9.466 9.466 0 0112 5c5.523 0 10 4.477 10 10a9.465 9.465 0 01-2.11 6.108M6.228 6.228A9.466 9.466 0 002 15c0 5.523 4.477 10 10 10a9.466 9.466 0 006.772-2.772"
                  />
                </svg>
              ) : (
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-5 w-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>

          <div className="text-right mt-1">
            <button
              type="button"
              onClick={() =>
                toast("Password reset is disabled for review convenience.")
              }
              className="text-xs text-primary hover:underline"
            >
              Forget Password?
            </button>
          </div>
        </div>

        {error && (
          <p className="text-error text-sm font-medium">{error}</p>
        )}

        <button
          type="submit"
          disabled={isBusy}
          className="btn btn-primary w-full rounded-lg"
        >
          {loading ? (
            <span className="loading loading-spinner loading-sm"></span>
          ) : (
            "Login"
          )}
        </button>
      </form>

      <div className="divider text-xs opacity-60">OR</div>

      <button
        onClick={handleGoogleLogin}
        disabled={isBusy}
        className="btn btn-outline w-full rounded-lg"
      >
        {googleLoading ? (
          <span className="loading loading-spinner loading-sm"></span>
        ) : (
          "Continue with Google"
        )}
      </button>

      <p className="text-center text-sm mt-6">
        New to BookNook?{" "}
        <Link
          href="/register"
          className="text-primary font-semibold hover:underline"
        >
          Register here
        </Link>
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <span className="loading loading-spinner loading-lg"></span>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}