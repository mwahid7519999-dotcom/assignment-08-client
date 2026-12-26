import Link from "next/link";
import { BookOpen, Mail, Phone, MapPin } from "lucide-react";
import type { LucideProps } from "lucide-react";
import { cacheLife } from "next/cache";

// ---------------------------------------------------------------------------
// Brand icons — removed from lucide-react v1+ for trademark reasons.
// Defined locally as inline SVGs with lucide's stroke styling so they
// visually match the other icons in the footer.
// ---------------------------------------------------------------------------
const Facebook = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
  </svg>
);

const Github = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
  </svg>
);

const Linkedin = (props: LucideProps) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="24"
    height="24"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    {...props}
  >
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

// ---------------------------------------------------------------------------
// `new Date()` is non-deterministic and blocked during prerender in Next.js 16.
// Wrapping it in a "use cache" function computes it once and reuses it.
// ---------------------------------------------------------------------------
async function getCurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Footer() {
  const year = await getCurrentYear();

  return (
    <footer className="bg-base-200 text-base-content border-t border-base-300 mt-20">
      <div className="max-w-7xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <Link href="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight text-primary mb-3">
            <BookOpen className="w-7 h-7" />
            <span>BookNook</span>
          </Link>
          <p className="text-sm leading-relaxed opacity-80 max-w-sm">
            BookNook is a community-driven online library where readers share their personal shelves, discover timeless classics, and borrow books effortlessly.
          </p>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-3">Contact Information</h3>
          <ul className="space-y-2 text-sm opacity-85">
            <li className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary" /> 42 Knowledge Avenue, Dhaka 1212
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary" /> +880 1700-123456
            </li>
            <li className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" /> support@booknook.library
            </li>
          </ul>
        </div>

        <div>
          <h3 className="text-lg font-bold mb-3">Follow Our Community</h3>
          <p className="text-sm opacity-80 mb-4">Stay updated with our latest arrivals and reading challenges.</p>
          <div className="flex items-center gap-3">
            {/* Official X Logo */}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="X"
              className="btn btn-circle btn-sm btn-outline hover:btn-primary"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Facebook"
              className="btn btn-circle btn-sm btn-outline hover:btn-primary"
            >
              <Facebook className="w-4 h-4" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              className="btn btn-circle btn-sm btn-outline hover:btn-primary"
            >
              <Github className="w-4 h-4" />
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
              className="btn btn-circle btn-sm btn-outline hover:btn-primary"
            >
              <Linkedin className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-base-300 py-4 text-center text-sm opacity-75">
        © {year} BookNook Library. All rights reserved.
      </div>
    </footer>
  );
}