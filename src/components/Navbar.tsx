"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useSession, signOut } from "../app/Lib/auth-client";
import { BookOpen, Sun, Moon, LogOut, User } from "lucide-react";
import { Suspense, useEffect, useSyncExternalStore } from "react";
import toast from "react-hot-toast";

const subscribeToTheme = (callback: () => void) => {
  window.addEventListener("storage", callback);
  window.addEventListener("booknook-theme-change", callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("booknook-theme-change", callback);
  };
};

const getThemeSnapshot = () => localStorage.getItem("theme") || "light";
const getServerThemeSnapshot = () => "light";

// ✅ নিরাপদ src — string না হলে/খালি হলে fallback দেয়
const safeSrc = (src?: unknown): string =>
  typeof src === "string" && src.trim() !== "" ? src : "/avatar.png";

type NavLink = { name: string; href: string; private: boolean };

// ✅ pathname-নির্ভর মোবাইল লিংক (আলাদা কম্পোনেন্টে)
function MobileNavLinks({
  navLinks,
  isAuthenticated,
}: {
  navLinks: NavLink[];
  isAuthenticated: boolean;
}) {
  const pathname = usePathname();
  return (
    <ul
      tabIndex={0}
      className="menu menu-sm dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
    >
      {navLinks.map((link) =>
        !link.private || isAuthenticated ? (
          <li key={link.href}>
            <Link
              href={link.href}
              className={pathname === link.href ? "active font-semibold" : ""}
            >
              {link.name}
            </Link>
          </li>
        ) : null
      )}
    </ul>
  );
}

// ✅ pathname-নির্ভর ডেস্কটপ লিংক (আলাদা কম্পোনেন্টে)
function DesktopNavLinks({
  navLinks,
  isAuthenticated,
}: {
  navLinks: NavLink[];
  isAuthenticated: boolean;
}) {
  const pathname = usePathname();
  return (
    <ul className="menu menu-horizontal px-1 gap-1">
      {navLinks.map((link) =>
        !link.private || isAuthenticated ? (
          <li key={link.href}>
            <Link
              href={link.href}
              className={`rounded-lg px-4 py-2 font-medium transition ${
                pathname === link.href
                  ? "bg-primary text-primary-content"
                  : "hover:bg-base-200"
              }`}
            >
              {link.name}
            </Link>
          </li>
        ) : null
      )}
    </ul>
  );
}

export default function Navbar() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const theme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot
  );

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    localStorage.setItem("theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
    window.dispatchEvent(new Event("booknook-theme-change"));
  };

  const handleLogout = async () => {
    if (session?.user?.email) {
      localStorage.removeItem(`booknook_jwt_${session.user.email}`);
    }
    await signOut();
    toast.success("Logged out successfully");
    router.push("/login");
  };

  const navLinks: NavLink[] = [
    { name: "Home", href: "/", private: false },
    { name: "All Books", href: "/books", private: false },
    { name: "Add Book", href: "/add-book", private: true },
    { name: "My Books", href: "/my-books", private: true },
    { name: "My Borrows", href: "/my-borrows", private: true },
  ];

  const isAuthenticated = Boolean(session?.user);

  return (
    <header className="sticky top-0 z-50 bg-base-100/95 backdrop-blur border-b border-base-200">
      <div className="navbar max-w-7xl mx-auto px-4">
        <div className="navbar-start">
          <div className="dropdown">
            <div tabIndex={0} role="button" className="btn btn-ghost lg:hidden">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h8m-8 6h16"
                />
              </svg>
            </div>
            <Suspense fallback={null}>
              <MobileNavLinks
                navLinks={navLinks}
                isAuthenticated={isAuthenticated}
              />
            </Suspense>
          </div>
          <Link
            href="/"
            className="flex items-center gap-2 text-2xl font-bold tracking-tight text-primary"
          >
            <BookOpen className="w-7 h-7" />
            <span>BookNook</span>
          </Link>
        </div>

        <div className="navbar-center hidden lg:flex">
          <Suspense fallback={null}>
            <DesktopNavLinks
              navLinks={navLinks}
              isAuthenticated={isAuthenticated}
            />
          </Suspense>
        </div>

        <div className="navbar-end gap-3">
          <button
            onClick={toggleTheme}
            className="btn btn-ghost btn-circle"
            aria-label="Toggle Theme"
          >
            {theme === "light" ? (
              <Moon className="w-5 h-5" />
            ) : (
              <Sun className="w-5 h-5 text-yellow-400" />
            )}
          </button>

          {isPending ? (
            <span className="loading loading-spinner loading-sm text-primary"></span>
          ) : session?.user ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-circle avatar border border-primary"
              >
                <div className="w-10 rounded-full">
                  {/* ✅ safeSrc — খালি/object হলে fallback */}
                  <Image
                    alt={session.user.name || "User"}
                    src={safeSrc(session.user.image)}
                    width={40}
                    height={40}
                    className="rounded-full object-cover"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/avatar.png";
                    }}
                  />
                </div>
              </div>
              <ul
                tabIndex={0}
                className="mt-3 z-[1] p-3 shadow-lg menu menu-sm dropdown-content bg-base-100 rounded-box w-56 border border-base-200"
              >
                <li className="px-3 py-2 border-b border-base-200 mb-1">
                  <span className="font-bold text-base truncate">
                    {session.user.name}
                  </span>
                  <span className="text-xs opacity-70 truncate">
                    {session.user.email}
                  </span>
                </li>
                <li>
                  <Link href="/profile" className="py-2">
                    <User className="w-4 h-4" /> My Profile
                  </Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="py-2 text-error">
                    <LogOut className="w-4 h-4" /> Logout
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                className="btn btn-primary btn-sm md:btn-md rounded-lg"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="btn btn-outline btn-primary btn-sm md:btn-md rounded-lg"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}