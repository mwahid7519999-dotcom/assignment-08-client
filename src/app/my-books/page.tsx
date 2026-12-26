"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import PrivateRoute from "@/components/PrivateRoute";
import { useSession } from "../../app/Lib/auth-client";
import { fetchWithAuth } from "../../app/Lib/api";
import { Book } from "@/components/BookCard";
import toast from "react-hot-toast";
import { Edit, Trash2 } from "lucide-react";

// ✅ নিরাপদ src — string না হলে/খালি হলে fallback
const safeSrc = (src?: unknown): string =>
  typeof src === "string" && src.trim() !== "" ? src : "/avatar.png";

const hasValidImage = (src?: unknown): boolean =>
  typeof src === "string" && src.trim() !== "";

export default function MyBooksPage() {
  const { data: session } = useSession();
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [deletingBookId, setDeletingBookId] = useState<string | null>(null);

  useEffect(() => {
    document.title = "BookNook | My Books";

    if (!session?.user?.email) return;

    let cancelled = false;

    setLoading(true);
    setError(null);

    // ✅ raw fetch → fetchWithAuth (auth + error handling একসাথে)
    fetchWithAuth(`/books?email=${session.user.email}`, session.user.email)
      .then((data) => {
        if (cancelled) return;
        console.log("MY BOOKS RESPONSE:", data);

        // ✅ যেকোনো shape handle: array / { books } / { data }
        const list = Array.isArray(data)
          ? data
          : data?.books ?? data?.data ?? [];

        setBooks(list);
      })
      .catch((err) => {
        if (cancelled) return;
        console.error("MY BOOKS ERROR:", err);
        setError(err?.message || "Failed to load books");
        toast.error(err?.message || "Failed to load books");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [session]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBook || !session?.user?.email) return;

    try {
      await fetchWithAuth(`/books/${editingBook._id}`, session.user.email, {
        method: "PATCH",
        body: JSON.stringify({
          title: editingBook.title,
          author: editingBook.author,
          category: editingBook.category,
          image: editingBook.image,
          description: editingBook.description,
          totalCopies: Number(editingBook.totalCopies),
        }),
      });

      setBooks((prev) =>
        prev.map((b) => (b._id === editingBook._id ? editingBook : b))
      );
      toast.success("Book updated successfully!");
      setEditingBook(null);
    } catch (error: any) {
      toast.error(error?.message || "Update failed");
    }
  };

  const confirmDelete = async () => {
    if (!deletingBookId || !session?.user?.email) return;

    try {
      await fetchWithAuth(`/books/${deletingBookId}`, session.user.email, {
        method: "DELETE",
      });
      setBooks((prev) => prev.filter((b) => b._id !== deletingBookId));
      toast.success("Book removed from the library.");
      setDeletingBookId(null);
    } catch (error: any) {
      toast.error(error?.message || "Delete failed");
    }
  };

  return (
    <PrivateRoute>
      <div className="max-w-7xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-primary mb-6">My Added Books</h1>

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
        ) : books.length === 0 ? (
          <p className="opacity-70 py-12">You have not added any books yet.</p>
        ) : (
          <div className="overflow-x-auto bg-base-100 rounded-xl border border-base-200 shadow-sm">
            <table className="table">
              <thead>
                <tr>
                  <th>Cover</th>
                  <th>Title</th>
                  <th>Author</th>
                  <th>Category</th>
                  <th>Copies</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {books.map((book) => (
                  <tr key={book._id}>
                    <td>
                      {/* ✅ শর্তসাপেক্ষে render — খালি src কখনো যাবে না */}
                      {hasValidImage(book.image) ? (
                        <div className="relative w-12 h-16">
                          <Image
                            src={safeSrc(book.image)}
                            alt={book.title || "Book"}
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
                    <td className="font-semibold">{book.title}</td>
                    <td>{book.author}</td>
                    <td>
                      <span className="badge badge-outline">{book.category}</span>
                    </td>
                    <td>{book.totalCopies}</td>
                    <td className="text-right space-x-2">
                      <button
                        onClick={() => setEditingBook(book)}
                        className="btn btn-sm btn-primary rounded-lg"
                      >
                        <Edit className="w-4 h-4" /> Edit
                      </button>
                      <button
                        onClick={() => setDeletingBookId(book._id)}
                        className="btn btn-sm btn-error text-white rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" /> Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Edit Modal */}
        {editingBook && (
          <div className="modal modal-open">
            <div className="modal-box max-w-lg">
              <h3 className="font-bold text-xl text-primary mb-4">
                Edit Book Details
              </h3>
              <form onSubmit={handleUpdate} className="space-y-3">
                <div>
                  <label className="label text-sm">Title</label>
                  <input
                    type="text"
                    required
                    value={editingBook.title}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, title: e.target.value })
                    }
                    className="input input-bordered w-full"
                  />
                </div>
                <div>
                  <label className="label text-sm">Author</label>
                  <input
                    type="text"
                    required
                    value={editingBook.author}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, author: e.target.value })
                    }
                    className="input input-bordered w-full"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="label text-sm">Category</label>
                    <select
                      value={editingBook.category}
                      onChange={(e) =>
                        setEditingBook({
                          ...editingBook,
                          category: e.target.value,
                        })
                      }
                      className="select select-bordered w-full"
                    >
                      <option value="Fiction">Fiction</option>
                      <option value="Science">Science</option>
                      <option value="History">History</option>
                      <option value="Kids">Kids</option>
                      <option value="Others">Others</option>
                    </select>
                  </div>
                  <div>
                    <label className="label text-sm">Total Copies</label>
                    <input
                      type="number"
                      min={0}
                      required
                      value={editingBook.totalCopies}
                      onChange={(e) =>
                        setEditingBook({
                          ...editingBook,
                          totalCopies: Number(e.target.value),
                        })
                      }
                      className="input input-bordered w-full"
                    />
                  </div>
                </div>
                <div>
                  <label className="label text-sm">Image URL</label>
                  <input
                    type="url"
                    required
                    value={editingBook.image}
                    onChange={(e) =>
                      setEditingBook({ ...editingBook, image: e.target.value })
                    }
                    className="input input-bordered w-full"
                  />
                </div>
                <div>
                  <label className="label text-sm">Description</label>
                  <textarea
                    rows={3}
                    required
                    value={editingBook.description}
                    onChange={(e) =>
                      setEditingBook({
                        ...editingBook,
                        description: e.target.value,
                      })
                    }
                    className="textarea textarea-bordered w-full"
                  />
                </div>
                <div className="modal-action">
                  <button
                    type="button"
                    onClick={() => setEditingBook(null)}
                    className="btn btn-ghost"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary rounded-lg">
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Custom Delete Confirmation Modal */}
        {deletingBookId && (
          <div className="modal modal-open">
            <div className="modal-box">
              <h3 className="font-bold text-lg text-error">Confirm Deletion</h3>
              <p className="py-4 text-sm opacity-80">
                Are you sure you want to permanently remove this book from
                BookNook? This action cannot be undone.
              </p>
              <div className="modal-action">
                <button
                  onClick={() => setDeletingBookId(null)}
                  className="btn btn-ghost"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="btn btn-error text-white rounded-lg"
                >
                  Yes, Delete Book
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </PrivateRoute>
  );
}