"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import PrivateRoute from "@/components/PrivateRoute";
import { useSession } from "../../app/Lib/auth-client";
import { fetchWithAuth } from "../../app/Lib/api";
import toast from "react-hot-toast";

interface BorrowRecord {
  _id: string;
  bookId: string;
  bookTitle: string;
  bookImage?: string;
  borrowDate: string;
  returnDate: string;
}

// ✅ নিরাপদ src — string না হলে/খালি হলে fallback
const safeSrc = (src?: unknown): string =>
  typeof src === "string" && src.trim() !== "" ? src : "/avatar.png";

const hasValidImage = (src?: unknown): boolean =>
  typeof src === "string" && src.trim() !== "";

export default function MyBorrowsPage() {
  const { data: session } = useSession();
  const [borrows, setBorrows] = useState<BorrowRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.title = "BookNook | My Borrows";

    if (!session?.user?.email) {
      // session লোড হওয়ার আগে spinner দেখাই
      return;
    }

    let cancelled = false;

    setLoading(true);
    setError(null);

    fetchWithAuth(`/borrows?email=${session.user.email}`, session.user.email)
      .then((data) => {
        if (cancelled) return;
        console.log("BORROWS RESPONSE:", data);

        // ✅ যেকোনো shape handle করে: array / { borrows } / { data }
        const list = Array.isArray(data)
          ? data
          : data?.borrows ?? data?.data ?? [];

        setBorrows(list);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("BORROWS ERROR:", err);
        setError(err?.message || "Failed to load borrows");
        toast.error(err?.message || "Failed to load borrows");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session]);

  const handleReturn = async (id: string) => {
    if (!session?.user?.email) return;

    try {
      await fetchWithAuth(`/borrows/${id}`, session.user.email, {
        method: "DELETE",
      });
      setBorrows((prev) => prev.filter((item) => item._id !== id));
      toast.success("Book returned to the library shelf!");
    } catch (error: any) {
      toast.error(error?.message || "Failed to return book");
    }
  };

  return (
    <PrivateRoute>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-primary mb-6">
          My Borrowed Books
        </h1>

        {loading ? (
          <div className="flex justify-center py-20">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : error ? (
          <div className="alert alert-error">
            <span>{error}</span>
            <button
              className="btn btn-sm"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
          </div>
        ) : borrows.length === 0 ? (
          <p className="opacity-70 py-12">
            You have no active borrowed books right now.
          </p>
        ) : (
          <div className="overflow-x-auto bg-base-100 rounded-xl border border-base-200 shadow-sm">
            <table className="table">
              <thead>
                <tr>
                  <th>Cover</th>
                  <th>Book Title</th>
                  <th>Borrow Date</th>
                  <th>Return Date</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {borrows.map((item) => (
                  <tr key={item._id}>
                    <td>
                      {/* ✅ শর্তসাপেক্ষে render — খালি src কখনো যাবে না */}
                      {hasValidImage(item.bookImage) ? (
                        <div className="relative w-12 h-16">
                          <Image
                            src={safeSrc(item.bookImage)}
                            alt={item.bookTitle || "Book"}
                            fill
                            sizes="48px"
                            className="object-cover rounded"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-16 bg-base-200 rounded flex items-center justify-center text-[10px] text-gray-400">
                          No Cover
                        </div>
                      )}
                    </td>
                    <td className="font-semibold">{item.bookTitle}</td>
                    <td>{item.borrowDate}</td>
                    <td>{item.returnDate}</td>
                    <td className="text-right">
                      <button
                        onClick={() => handleReturn(item._id)}
                        className="btn btn-primary btn-sm rounded-lg"
                      >
                        Return Book
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </PrivateRoute>
  );
}