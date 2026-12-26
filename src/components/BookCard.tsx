"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";

export interface Book {
  _id: string;
  title: string;
  author: string;
  category: string;
  image: string;
  description: string;
  totalCopies: number;
  userName: string;
  userEmail: string;
}

export default function BookCard({ book }: { book: Book }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.3 }}
      className="card bg-base-100 border border-base-200 shadow-sm hover:shadow-md transition-all h-full flex flex-col justify-between"
    >
      <figure className="relative h-64 w-full overflow-hidden bg-base-200">
        <Image
          src={book.image}
          alt={book.title}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
        />
      </figure>
      <div className="card-body p-5 flex flex-col grow justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="badge badge-primary badge-outline text-xs font-medium">
              {book.category}
            </span>
            <span className={`text-xs font-semibold ${book.totalCopies > 0 ? "text-success" : "text-error"}`}>
              {book.totalCopies > 0 ? `${book.totalCopies} Copies Left` : "Out of Stock"}
            </span>
          </div>
          <h3 className="card-title text-lg font-bold line-clamp-1">{book.title}</h3>
          <p className="text-sm opacity-75 mt-1">By {book.author}</p>
        </div>

        <div className="card-actions mt-4">
          <Link href={`/books/${book._id}`} className="btn btn-primary w-full rounded-lg">
            View Details
          </Link>
        </div>
      </div>
    </motion.div>
  );
}