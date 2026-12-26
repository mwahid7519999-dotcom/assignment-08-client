"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "@/app/Lib/auth-client";
import { fetchWithAuth } from "@/app/Lib/api";
import toast from "react-hot-toast";

// ✅ নিরাপদ src — string না হলে/খালি হলে fallback দেয়
const safeSrc = (src?: unknown): string =>
  typeof src === "string" && src.trim() !== "" ? src : "/avatar.png";

const hasValidImage = (src?: unknown): boolean =>
  typeof src === "string" && src.trim() !== "";

// ---------- ১. params-নির্ভর আসল কম্পোনেন্ট ----------
function BookDetailsContent() {
  const { id } = useParams<{ id: string }>();
  const { data: session } = useSession();
  const router = useRouter();

  const [book, setBook] = useState<any>(null);
  const [loadedId, setLoadedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [borrowing, setBorrowing] = useState(false);

  const loading = loadedId !== id;

  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    (async () => {
      try {
        const res = await fetch(
          `${process.env.NEXT_PUBLIC_API_URL}/books/${id}`
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data?.message || `Failed to load (${res.status})`);
        }

        if (!cancelled) {
          setBook(data);
          setError(null);
          setLoadedId(id);
        }
      } catch (err: any) {
        console.error("Book load error:", err);
        if (!cancelled) {
          setError(err?.message || "Failed to load book");
          setLoadedId(id);
          toast.error(err?.message || "Failed to load book");
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleBorrow = async () => {
    if (!session?.user?.email) {
      toast.error("Please sign in to borrow");
      router.push("/login");
      return;
    }
    if (!book) return;

    try {
      setBorrowing(true);

      const now = new Date();
      const borrowDate = now.toISOString().slice(0, 10);
      const returnDate = new Date(now.getTime() + 14 * 864e5)
        .toISOString()
        .slice(0, 10);

      await fetchWithAuth("/borrows", session.user.email, {
        method: "POST",
        body: JSON.stringify({
          bookId: id,
          bookTitle: book.title,
          bookImage: book.image || "",     // ✅ নতুন — MyBorrows-এ ছবি দেখাবে
          userEmail: session.user.email,
          userName: session.user.name,
          borrowDate,                       // ✅ নতুন
          returnDate,                       // ✅ নতুন (১৪ দিন পর)
        }),
      });

      toast.success("Book borrowed successfully!");
      router.push("/my-borrows");
    } catch (err: any) {
      toast.error(err?.message || "Borrow failed");
    } finally {
      setBorrowing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <p className="text-gray-500">{error || "Book not found."}</p>
        <Link href="/books" className="btn btn-primary mt-4">
          Back to All Books
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <Link
        href="/books"
        className="text-sm text-primary hover:underline mb-6 inline-block"
      >
        ← Back to All Books
      </Link>

      <div className="bg-base-100 border border-base-200 rounded-2xl p-8 shadow-sm flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-56 shrink-0">
          {/* ✅ শর্তসাপেক্ষে render — খালি src কখনো যাবে না */}
          {hasValidImage(book.image) ? (
            <div className="relative w-full aspect-[3/4]">
              <Image
                src={safeSrc(book.image)}
                alt={book.title || "Book"}
                fill
                sizes="(max-width: 768px) 100vw, 224px"
                className="rounded-xl object-cover"
              />
            </div>
          ) : (
            <div className="w-full aspect-[3/4] bg-base-200 rounded-xl flex items-center justify-center text-sm text-gray-400">
              No Cover
            </div>
          )}
        </div>

        <div className="flex-1">
          <h1 className="text-3xl font-bold text-primary mb-2">
            {book.title}
          </h1>
          <p className="text-gray-600 mb-1">by {book.author}</p>
          <p className="text-sm text-gray-400 mb-4">{book.category}</p>

          <p className="text-gray-700 leading-relaxed mb-6">
            {book.description}
          </p>

          <div className="flex items-center gap-4 mb-6 text-sm text-gray-500">
            <span>Total Copies: {book.totalCopies}</span>
            {book.userName && <span>Added by: {book.userName}</span>}
          </div>

          <button
            onClick={handleBorrow}
            disabled={borrowing || (book.totalCopies ?? 0) <= 0}
            className="btn btn-primary rounded-lg"
          >
            {borrowing ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (book.totalCopies ?? 0) > 0 ? (
              "Borrow Book"
            ) : (
              "Out of Stock"
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- ২. পেজ — Suspense দিয়ে মুড়ানো ----------
export default function BookDetailsPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-3xl mx-auto px-4 py-12">
          <span className="loading loading-spinner loading-lg text-primary"></span>
        </div>
      }
    >
      <BookDetailsContent />
    </Suspense>
  );
}