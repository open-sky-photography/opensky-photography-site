
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@supabase/supabase-js";

export const instant = false;

type Review = {
  id: number;
  customer_name: string;
  review_text: string;
  rating: number;
};

async function getApprovedReviews(): Promise<Review[]> {
  try {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !serviceKey) return [];

    const supabase = createClient(url, serviceKey);

    const { data, error } = await supabase
      .from("client_reviews")
      .select("id, customer_name, review_text, rating")
      .eq("is_approved", true)
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Reviews error:", error);
      return [];
    }

    return data || [];
  } catch (error) {
    console.error("Reviews load error:", error);
    return [];
  }
}

const services = [
  {
    number: "01",
    title: "Wedding Photography",
    description:
      "Beautiful wedding moments captured with creativity, emotion and timeless elegance.",
  },
  {
    number: "02",
    title: "Wedding Videography",
    description:
      "Cinematic wedding films that bring your precious memories back to life.",
  },
  {
    number: "03",
    title: "Pre-Wedding Shoot",
    description:
      "Creative pre-wedding sessions that tell your unique story.",
  },
  {
    number: "04",
    title: "Event Photography",
    description:
      "Professional photography for family functions and special celebrations.",
  },
];

const reasons = [
  {
    number: "01",
    title: "Professional Photography",
    description:
      "Experienced photography with creativity and attention to every special moment.",
  },
  {
    number: "02",
    title: "Premium Quality",
    description:
      "Beautifully edited photographs and cinematic videos with excellent quality.",
  },
  {
    number: "03",
    title: "On-Time Delivery",
    description:
      "We value your time and work to deliver your memories as promised.",
  },
  {
    number: "04",
    title: "Customer Satisfaction",
    description:
      "Your happiness and trust are important parts of our photography service.",
  },
];

const portfolio = [
  {
    src: "/images/wedding-hero.webp",
    title: "Wedding Moments",
    category: "Wedding Photography",
  },
  {
    src: "/images/wedding-portfolio-1.png",
    title: "Beautiful Celebrations",
    category: "Wedding Stories",
  },
  {
    src: "/images/open-sky-new-portfolio.jpg",
    title: "Wedding Celebration",
    category: "Wedding Photography",
  },
  {
    src: "/images/wedding-portfolio-3.png",
    title: "Special Memories",
    category: "Wedding Collection",
  },
];

export default async function Home() {
  const reviews = await getApprovedReviews();

  return (
    <main className="min-h-screen bg-[#090909] text-white">
      {/* HEADER */}
      <header className="sticky top-0 z-50 border-b border-[#c8a45d]/20 bg-black/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link
            href="/"
            className="text-xl font-bold tracking-widest text-[#d8b66b]"
          >
            OPEN SKY
            <span className="block text-[10px] tracking-[0.35em] text-white">
              PHOTOGRAPHY
            </span>
          </Link>

          <nav className="hidden items-center gap-8 text-sm md:flex">
            <Link href="/">Home</Link>
            <Link href="/customer/gallery">Customer Gallery</Link>
            <Link href="/login">Admin Login</Link>
          </nav>

          <a
            href="https://wa.me/916299844034"
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-[#d8b66b] px-4 py-2 text-xs text-[#d8b66b] hover:bg-[#d8b66b] hover:text-black"
          >
            Book Now
          </a>
        </div>
      </header>

      {/* HERO */}
      <section
        className="relative flex min-h-[650px] items-center bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg,rgba(0,0,0,.88),rgba(0,0,0,.42)),url('/images/wedding-premium.jpg')",
        }}
      >
        <div className="mx-auto w-full max-w-7xl px-6 py-24">
          <p className="mb-5 text-sm tracking-[0.4em] text-[#d8b66b]">
            WEDDING · STORIES · MEMORIES
          </p>

          <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
            Every Moment
            <span className="block text-[#d8b66b]">
              Deserves To Be
            </span>
            Remembered.
          </h1>

          <p className="mt-7 max-w-xl text-base leading-8 text-gray-300">
            We capture your beautiful celebrations with creativity, passion
            and cinematic storytelling. Your memories deserve something special.
          </p>

          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="https://wa.me/916299844034"
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-[#d8b66b] px-7 py-4 text-sm font-semibold text-black hover:bg-white"
            >
              Book Your Photoshoot
            </a>

            <Link
              href="/customer/gallery"
              className="rounded-full border border-white/60 px-7 py-4 text-sm hover:border-[#d8b66b] hover:text-[#d8b66b]"
            >
              View Customer Gallery
            </Link>
          </div>
        </div>
      </section>

      {/* ABOUT */}
      <section className="mx-auto grid max-w-7xl gap-12 px-6 py-24 md:grid-cols-2">
        <div>
          <p className="mb-4 text-xs tracking-[0.4em] text-[#d8b66b]">
            ABOUT OPEN SKY
          </p>

          <h2 className="text-4xl font-semibold leading-tight md:text-5xl">
            Turning Your Moments Into
            <span className="text-[#d8b66b]">
              {" "}Forever Memories.
            </span>
          </h2>
        </div>

        <div className="flex items-center">
          <p className="leading-8 text-gray-400">
            Open Sky Photography is dedicated to capturing the emotions,
            traditions and unforgettable moments of your special occasions.
            From wedding ceremonies to family celebrations, we focus on every
            little detail that makes your story unique.
          </p>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="border-y border-white/10 bg-[#101010] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs tracking-[0.4em] text-[#d8b66b]">
              THE OPEN SKY EXPERIENCE
            </p>

            <h2 className="text-4xl font-semibold md:text-5xl">
              Why Choose <span className="text-[#d8b66b]">Open Sky?</span>
            </h2>

            <p className="mt-4 text-gray-400">
              Every picture tells a story. Every moment deserves the best.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {reasons.map((reason) => (
              <div
                key={reason.number}
                className="border border-[#d8b66b]/20 bg-black p-7 transition hover:-translate-y-2 hover:border-[#d8b66b]"
              >
                <p className="mb-8 text-sm text-[#d8b66b]">
                  {reason.number}
                </p>

                <h3 className="mb-4 text-xl font-semibold">
                  {reason.title}
                </h3>

                <p className="text-sm leading-7 text-gray-400">
                  {reason.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLIENT REVIEWS */}
      <section className="bg-[#090909] px-6 py-24">
        <div className="mx-auto max-w-6xl">
          <div className="text-center">
            <p className="mb-4 text-xs tracking-[0.4em] text-[#d8b66b]">
              YOUR EXPERIENCE MATTERS
            </p>

            <h2 className="text-4xl font-semibold md:text-5xl">
              Client <span className="text-[#d8b66b]">Reviews</span>
            </h2>

            <p className="mx-auto mt-6 max-w-2xl leading-8 text-gray-400">
              Read the experiences shared by customers of Open Sky Photography.
              Every published review has been approved by our team.
            </p>
          </div>

          {reviews.length > 0 ? (
            <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {reviews.map((review) => (
                <article
                  key={review.id}
                  className="border border-[#d8b66b]/30 bg-[#111] p-7 transition hover:-translate-y-1 hover:border-[#d8b66b]"
                >
                  <div className="mb-5 text-xl tracking-widest text-[#d8b66b]">
                    {"★".repeat(review.rating)}
                    {"☆".repeat(5 - review.rating)}
                  </div>

                  <p className="min-h-24 whitespace-pre-wrap text-sm leading-7 text-gray-300">
                    &ldquo;{review.review_text}&rdquo;
                  </p>

                  <div className="mt-6 border-t border-white/10 pt-5">
                    <h3 className="font-semibold text-white">
                      {review.customer_name}
                    </h3>

                    <p className="mt-1 text-xs text-[#d8b66b]">
                      Verified Published Review
                    </p>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-12 border border-[#d8b66b]/30 bg-[#111] px-7 py-12 text-center">
              <div className="mb-5 text-4xl text-[#d8b66b]">
                ★★★★★
              </div>

              <h3 className="text-2xl font-semibold">
                Share Your Experience
              </h3>

              <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-gray-400">
                No customer reviews have been published yet.
                If you have worked with Open Sky Photography,
                we would love to hear about your experience.
              </p>
            </div>
          )}

          <div className="mt-12 text-center">
            <a
              href="https://wa.me/916299844034?text=Hello%20Open%20Sky%20Photography%2C%20I%20would%20like%20to%20share%20my%20feedback."
              target="_blank"
              rel="noreferrer"
              className="inline-block rounded-full bg-[#d8b66b] px-8 py-4 text-sm font-semibold text-black transition hover:bg-white"
            >
              Share Your Feedback
            </a>
          </div>
        </div>
      </section>

      {/* SERVICES */}
      <section className="border-y border-white/10 bg-[#101010] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-3 text-xs tracking-[0.4em] text-[#d8b66b]">
              WHAT WE DO
            </p>

            <h2 className="text-4xl font-semibold">
              Our Services
            </h2>

            <p className="mt-4 text-gray-400">
              Professional photography for your unforgettable occasions.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {services.map((service) => (
              <div
                key={service.number}
                className="border border-[#d8b66b]/20 bg-black p-7 transition hover:-translate-y-2 hover:border-[#d8b66b]"
              >
                <p className="mb-8 text-sm text-[#d8b66b]">
                  {service.number}
                </p>

                <h3 className="mb-4 text-xl font-semibold">
                  {service.title}
                </h3>

                <p className="text-sm leading-7 text-gray-400">
                  {service.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WEDDING PORTFOLIO */}
      <section className="bg-[#090909] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-4 text-xs tracking-[0.4em] text-[#d8b66b]">
              OUR BEST WORK
            </p>

            <h2 className="text-4xl font-semibold md:text-5xl">
              Wedding <span className="text-[#d8b66b]">Portfolio</span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-gray-400">
              A collection of beautiful moments, unforgettable emotions
              and timeless wedding memories.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {portfolio.map((photo) => (
              <div
                key={photo.src}
                className="group overflow-hidden border border-[#d8b66b]/20 bg-[#111] transition duration-500 hover:-translate-y-2 hover:border-[#d8b66b]"
              >
                <div className="relative aspect-[3/4] overflow-hidden">
                  <Image
                    src={photo.src}
                    alt={photo.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition duration-700 group-hover:scale-110"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent opacity-80" />

                  <div className="absolute bottom-0 left-0 w-full p-5">
                    <p className="mb-2 text-[10px] tracking-[0.3em] text-[#d8b66b]">
                      {photo.category}
                    </p>

                    <h3 className="text-xl font-semibold">
                      {photo.title}
                    </h3>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <a
              href="https://wa.me/916299844034"
              target="_blank"
              rel="noreferrer"
              className="inline-block rounded-full border border-[#d8b66b] px-8 py-4 text-sm text-[#d8b66b] transition hover:bg-[#d8b66b] hover:text-black"
            >
              Book Your Wedding Shoot
            </a>
          </div>
        </div>
      </section>

      {/* CUSTOMER GALLERY */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="border border-[#d8b66b]/30 bg-gradient-to-br from-[#17130b] to-black px-7 py-16 text-center md:px-16">
          <p className="mb-4 text-xs tracking-[0.4em] text-[#d8b66b]">
            YOUR MEMORIES, YOUR CHOICE
          </p>

          <h2 className="text-3xl font-semibold md:text-5xl">
            Your Wedding Photos Are Waiting
          </h2>

          <p className="mx-auto mt-5 max-w-xl leading-7 text-gray-400">
            Open your private gallery, select your favourite photographs and
            submit your final selection online.
          </p>

          <Link
            href="/customer/gallery"
            className="mt-9 inline-block rounded-full bg-[#d8b66b] px-8 py-4 text-sm font-semibold text-black hover:bg-white"
          >
            Open Customer Gallery
          </Link>
        </div>
      </section>

      {/* CONTACT */}
      <section className="border-t border-white/10 bg-[#101010] px-6 py-20">
        <div className="mx-auto max-w-7xl text-center">
          <p className="mb-4 text-xs tracking-[0.4em] text-[#d8b66b]">
            LET'S CREATE MEMORIES
          </p>

          <h2 className="text-4xl font-semibold">
            Contact Open Sky Photography
          </h2>

          <p className="mt-5 text-gray-400">
            For wedding bookings, events and photography enquiries.
          </p>

          <div className="mt-9 flex flex-wrap justify-center gap-5">
            <a href="tel:9380315753" className="text-[#d8b66b]">
              9380315753
            </a>

            <a href="tel:6299844034" className="text-[#d8b66b]">
              6299844034
            </a>
          </div>

          <p className="mt-7 text-sm text-gray-400">
            Jehanabad · Bihar Sharif · Nalanda · Islampur
          </p>

          <a
            href="https://wa.me/916299844034"
            target="_blank"
            rel="noreferrer"
            className="mt-8 inline-block rounded-full border border-[#d8b66b] px-7 py-3 text-sm text-[#d8b66b] hover:bg-[#d8b66b] hover:text-black"
          >
            Message Us on WhatsApp
          </a>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 px-6 py-8 text-center">
        <p className="text-sm text-gray-500">
          © 2027 Open Sky Photography. All Rights Reserved.
        </p>
      </footer>
    </main>
  );
}
