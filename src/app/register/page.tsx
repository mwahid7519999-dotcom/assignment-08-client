"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp, signIn, signOut } from "../../app/Lib/auth-client";
import toast from "react-hot-toast";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [photoURL, setPhotoURL] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    document.title = "BookNook | Register";
  }, []);

  const validatePassword = (pwd: string): string => {
    if (pwd.length < 6) return "Password must be at least 6 characters long.";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one Uppercase letter.";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one Lowercase letter.";
    return "";
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();

    const validationMsg = validatePassword(password);
    if (validationMsg) {
      setPasswordError(validationMsg);
      toast.error(validationMsg);
      return;
    }

    setPasswordError("");
    setLoading(true);

    try {
      const { error } = await signUp.email({
        email,
        password,
        name,
        image: photoURL || "https://i.ibb.co/4pDNDk1/avatar.png",
      });

      if (error) {
        const msg = error.message || "Registration failed";
        setPasswordError(msg);
        toast.error(msg);
        return;
      }

      // Requirement: successful registration → Login page
      await signOut();
      toast.success("Registration successful! Please log in.");
      router.push("/login");
    } catch (err: any) {
      const msg = err?.message || "Something went wrong. Please try again.";
      setPasswordError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      await signIn.social({ provider: "google", callbackURL: "/" });
    } catch (err: any) {
      toast.error(err?.message || "Google sign-in failed");
      setGoogleLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto my-14 p-8 bg-base-100 border border-base-200 rounded-xl shadow-sm">
      <h1 className="text-3xl font-bold text-primary text-center mb-6">
        Create an Account
      </h1>

      <form onSubmit={handleRegister} className="space-y-4">
        <div>
          <label className="label font-medium text-sm">Full Name</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
            className="input input-bordered w-full"
          />
        </div>

        <div>
          <label className="label font-medium text-sm">Email Address</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="arif@example.com"
            className="input input-bordered w-full"
          />
        </div>

        <div>
          <label className="label font-medium text-sm">Photo URL</label>
          <input
            type="url"
            required
            value={photoURL}
            onChange={(e) => setPhotoURL(e.target.value)}
            placeholder="https://i.ibb.co/your-photo.jpg"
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
      onChange={(e) => {
        setPassword(e.target.value);
        if (passwordError) setPasswordError(validatePassword(e.target.value));
      }}
      placeholder="At least 6 chars, 1 uppercase, 1 lowercase"
      className="input input-bordered w-full pr-12"
    />

    {/* Show / Hide Password Toggle */}
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? "Hide password" : "Show password"}
      className="absolute inset-y-0 right-3 flex items-center text-base-content/60 hover:text-primary"
    >
      {showPassword ?  (
        // Eye icon (পাসওয়ার্ড দেখা যাচ্ছে)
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
      ):
      (
        // Eye-off icon (পাসওয়ার্ড লুকানো অবস্থায়)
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
      ) }
    </button>
  </div>

  {passwordError && (
    <p className="text-error text-xs mt-1 font-medium">{passwordError}</p>
  )}
</div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary w-full rounded-lg"
        >
          {loading ? (
            <span className="loading loading-spinner loading-sm"></span>
          ) : (
            "Register"
          )}
        </button>
      </form>

      <div className="divider text-xs opacity-60">OR</div>

      <button
        onClick={handleGoogleLogin}
        disabled={googleLoading}
        className="btn btn-outline w-full rounded-lg"
      >
        {googleLoading ? (
          <span className="loading loading-spinner loading-sm"></span>
        ) : (
          "Continue with Google"
        )}
      </button>

      <p className="text-center text-sm mt-6">
        Already have an account?{" "}
        <Link href="/login" className="text-primary font-semibold hover:underline">
          Login here
        </Link>
      </p>
    </div>
  );
}