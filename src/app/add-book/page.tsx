"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PrivateRoute from "@/components/PrivateRoute";
import { useSession } from "../../app/Lib/auth-client";
import { fetchWithAuth } from "../../app/Lib/api";
import toast from "react-hot-toast";

export default function AddBookPage() {
  const { data: session } = useSession();
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [category, setCategory] = useState("Fiction");
  const [totalCopies, setTotalCopies] = useState(3);
  const [description, setDescription] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    document.title = "BookNook | Add Book";
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // ✅ Validation
    if (!session?.user?.email) {
      toast.error("Please sign in first.");
      return;
    }
    if (!imageFile) {
      toast.error("Please select a book cover image.");
      return;
    }

    // ✅ API key check — এটা না থাকলেই ImgBB 400 দেয়
    const apiKey = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
    if (!apiKey) {
      toast.error("ImgBB API key is missing. Check your .env.local");
      return;
    }

    try {
      setSubmitting(true);

      // ---------- Step 1: ImgBB-তে ছবি আপলোড ----------
      const formData = new FormData();
      formData.append("image", imageFile);

      // ⚠️ FormData-এর জন্য Content-Type হাতে সেট করবেন না (browser boundary যোগ করবে)
      const imgRes = await fetch(
        `https://api.imgbb.com/1/upload?key=${apiKey}`,
        { method: "POST", body: formData }
      );

      const imgData = await imgRes.json().catch(() => null);
      if (!imgRes.ok || !imgData?.success) {
        const msg = imgData?.error?.message || `Image upload failed (${imgRes.status})`;
        console.error("ImgBB error:", imgRes.status, imgData);
        throw new Error(msg);
      }

      // ---------- Step 2: /books API-তে বইয়ের রেকর্ড তৈরি ----------
      const bookRes = await fetchWithAuth("/books", session.user.email, {
        method: "POST",
        headers: { "Content-Type": "application/json" },  // ✅ এটাই 400 ফিক্স করে
        body: JSON.stringify({
          title,
          author,
          category,
          totalCopies: Number(totalCopies),
          image: imgData.data.display_url,
          description,
          userName: session.user.name,
          userEmail: session.user.email,
        }),
      });

      // ✅ fetchWithAuth যদি non-OK status throw না করে, নিজেই চেক করি
      const status = bookRes?.status ?? 200;
      if (bookRes?.ok === false || status >= 400) {
        let detail = "";
        try {
          const errBody = await bookRes.json();
          detail = errBody?.message || JSON.stringify(errBody);
        } catch {
          detail = await bookRes.text().catch(() => "");
        }
        console.error("Books API error:", status, detail);
        throw new Error(detail || `Failed to add book (${status})`);
      }

      toast.success("Book added to the library successfully!");
      router.push("/my-books");
    } catch (error: any) {
      console.error(error);
      toast.error(error?.message || "Failed to add book");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PrivateRoute>
      <div className="max-w-2xl mx-auto px-4 py-12">
        <h1 className="text-3xl font-bold text-primary mb-6">Add a New Book</h1>

        <form
          onSubmit={handleSubmit}
          className="space-y-4 bg-base-100 p-8 rounded-xl border border-base-200 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label font-medium text-sm">Book Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="The Midnight Library"
                className="input input-bordered w-full"
              />
            </div>

            <div>
              <label className="label font-medium text-sm">Author Name</label>
              <input
                type="text"
                required
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Matt Haig"
                className="input input-bordered w-full"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label font-medium text-sm">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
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
              <label className="label font-medium text-sm">Total Copies</label>
              <input
                type="number"
                min={1}
                required
                value={totalCopies}
                onChange={(e) => setTotalCopies(Number(e.target.value))}
                className="input input-bordered w-full"
              />
            </div>
          </div>

          <div>
            <label className="label font-medium text-sm">
              Book Cover Image (Upload to ImgBB)
            </label>
            <input
              type="file"
              accept="image/*"
              required
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="file-input file-input-bordered w-full"
            />
          </div>

          <div>
            <label className="label font-medium text-sm">Short Description</label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a concise summary of what this book is about..."
              className="textarea textarea-bordered w-full"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label font-medium text-sm">Added By (Name)</label>
              <input
                type="text"
                readOnly
                value={session?.user?.name || ""}
                className="input input-bordered w-full bg-base-200 cursor-not-allowed"
              />
            </div>
            <div>
              <label className="label font-medium text-sm">Added By (Email)</label>
              <input
                type="email"
                readOnly
                value={session?.user?.email || ""}
                className="input input-bordered w-full bg-base-200 cursor-not-allowed"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn btn-primary w-full rounded-lg mt-4"
          >
            {submitting ? (
              <span className="loading loading-spinner loading-sm"></span>
            ) : (
              "Add Book"
            )}
          </button>
        </form>
      </div>
    </PrivateRoute>
  );
}