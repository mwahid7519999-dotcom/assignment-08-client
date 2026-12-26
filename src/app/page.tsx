"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Autoplay, Pagination, Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import "swiper/css/navigation";
import BookCard, { Book } from "@/components/BookCard";
import { BookOpenCheck, Clock, RotateCcw, Quote } from "lucide-react";

// ✅ Swiper dynamic import — SSR বন্ধ (new Date() Cache Components error এড়াতে)
const Swiper = dynamic(
  () => import("swiper/react").then((m) => m.Swiper),
  { ssr: false }
);
const SwiperSlide = dynamic(
  () => import("swiper/react").then((m) => m.SwiperSlide),
  { ssr: false }
);

export default function HomePage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "BookNook | Home";
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/books?limit=6`)
      .then((res) => res.json())
      .then((data) => {
        setBooks(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const slides = [
    {
      title: "Share Your Personal Bookshelf With the World",
      subtitle: "Add your favorite physical and digital reads to our growing community catalog and help fellow readers discover their next adventure.",
      image: "https://images.unsplash.com/photo-1507842229356-51c61504d3ab?auto=format&fit=crop&w=1600&q=80",
    },
    {
      title: "Borrow Timeless Classics in Seconds",
      subtitle: "Browse across Science, Fiction, History, and Kids collections with instant availability tracking and zero hidden fees.",
      image: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?auto=format&fit=crop&w=1600&q=80",
    },
    {
      title: "Read, Return, and Repeat Effortlessly",
      subtitle: "Keep track of your borrowed books and return dates from your personalized dashboard with a single click.",
      image: "https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80",
    },
  ];

  return (
    <div className="space-y-20">
      {/* 1. Swiper Hero Slider */}
      <section>
        <Swiper
          modules={[Autoplay, Pagination, Navigation]}
          autoplay={{ delay: 4500, disableOnInteraction: false }}
          pagination={{ clickable: true }}
          navigation
          loop
          className="h-[480px] w-full"
        >
          {slides.map((slide, index) => (
            <SwiperSlide key={index}>
              <div
                className="relative h-full w-full bg-cover bg-center flex items-center justify-center"
                style={{ backgroundImage: `url(${slide.image})` }}
              >
                <div className="absolute inset-0 bg-black/65" />
                <div className="relative z-10 max-w-3xl mx-auto text-center px-4 text-white space-y-5">
                  <h1 className="text-3xl md:text-5xl font-bold leading-tight">{slide.title}</h1>
                  <p className="text-base md:text-lg text-gray-200 leading-relaxed">{slide.subtitle}</p>
                  <div>
                    <Link href="/books" className="btn btn-primary rounded-lg px-8">
                      Browse Books
                    </Link>
                  </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </section>

      {/* 2. Dynamic New Arrivals (Latest 6 Books) */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-3xl font-bold text-primary">New Arrivals</h2>
          <p className="opacity-75 mt-2 leading-relaxed">
            Explore the latest additions contributed by our community members, freshly added to the BookNook shelves.
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <span className="loading loading-spinner loading-lg text-primary"></span>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {books.map((book) => (
                <BookCard key={book._id} book={book} />
              ))}
            </div>
            <div className="text-center mt-10">
              <Link href="/books" className="btn btn-primary rounded-lg px-8">
                See All Books
              </Link>
            </div>
          </>
        )}
      </section>

      {/* 3. Extra Static Section 1: How Borrowing Works */}
      <section className="bg-base-200 py-16">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-bold text-primary">How Borrowing Works</h2>
            <p className="opacity-75 mt-2 leading-relaxed">
              Our library follows three simple steps so you can spend less time searching and more time reading.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="card bg-base-100 p-6 border border-base-300 shadow-sm text-center h-full">
              <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <BookOpenCheck className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-2">1. Pick an Available Book</h3>
              <p className="text-sm opacity-80 leading-relaxed">
                Browse our catalog and check real-time copy availability across Fiction, Science, History, and Kids genres.
              </p>
            </div>

            <div className="card bg-base-100 p-6 border border-base-300 shadow-sm text-center h-full">
              <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <Clock className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-2">2. Select Your Return Date</h3>
              <p className="text-sm opacity-80 leading-relaxed">
                Click "Borrow This Book", confirm your return schedule in the modal, and the copy count updates automatically.
              </p>
            </div>

            <div className="card bg-base-100 p-6 border border-base-300 shadow-sm text-center h-full">
              <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
                <RotateCcw className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-bold mb-2">3. One-Click Return</h3>
              <p className="text-sm opacity-80 leading-relaxed">
                Finished reading? Head over to your "My Borrows" tab and return the book so the next reader can enjoy it.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Extra Static Section 2: Reader Reviews */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-3xl font-bold text-primary">Reader Reviews</h2>
          <p className="opacity-75 mt-2 leading-relaxed">
            Hear what fellow book lovers say about sharing and borrowing through BookNook.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: "Nadia Rahman",
              role: "University Student",
              review: "BookNook helped me find rare science and history reference books for my semester projects without spending a fortune.",
            },
            {
              name: "Tariq Hasan",
              role: "Sci-Fi Enthusiast",
              review: "I listed twelve of my old novels here and seeing others borrow and enjoy them makes the community feel truly alive.",
            },
            {
              name: "Samira Chowdhury",
              role: "Parent & Educator",
              review: "The Kids category is wonderful! My children pick out new storybooks every weekend and learn the responsibility of returning them on time.",
            },
          ].map((item, i) => (
            <div key={i} className="card bg-base-100 border border-base-200 p-6 shadow-sm h-full flex flex-col justify-between">
              <div>
                <Quote className="w-8 h-8 text-primary/40 mb-3" />
                <p className="text-sm leading-relaxed opacity-85 mb-6">{item.review}</p>
              </div>
              <div>
                <h4 className="font-bold text-base">{item.name}</h4>
                <span className="text-xs opacity-70">{item.role}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}