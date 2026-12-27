# BookNook - A Small Online Library

**Live Website URL:** [https://booknook-library.vercel.app](https://booknook-library.vercel.app)

BookNook is a full-stack community online library built with Next.js (App Router), BetterAuth, Express.js, and MongoDB. Readers can contribute books, browse categories, borrow available copies, and return them seamlessly.

## Key Features
- **Authentication & Authorization:** Powered by BetterAuth with MongoDB Adapter (Email/Password & Google OAuth) paired with JWT-protected Express API endpoints.
- **Real-Time Inventory Tracking:** Atomic copy management (`$inc`) automatically decrements available copies upon borrowing and increments them upon return, disabling borrowing when out of stock.
- **Double-Borrow Protection:** Prevents users from borrowing multiple copies of the same book simultaneously.
- **Cloud Image Uploads & CRUD:** Seamless book cover hosting via ImgBB API, pre-filled edit modals, and custom confirmation modals for deletions.
- **Responsive UI & Dark/Light Mode:** Styled with Tailwind CSS, DaisyUI, Swiper.js sliders, and Framer Motion animations across mobile, tablet, and desktop views.