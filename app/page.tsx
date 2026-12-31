const services = [
  {
    title: "Wedding Photography",
    subtitle: "Beautiful moments, captured forever",
    image:
      "https://images.unsplash.com/photo-1519741497674-611481863552?w=1000",
  },
  {
    title: "Wedding Cinematography",
    subtitle: "Your story in cinematic frames",
    image:
      "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=1000",
  },
  {
    title: "Pre Wedding Shoot",
    subtitle: "Celebrate your love story",
    image:
      "https://images.unsplash.com/photo-1532712938310-34cb3982ef74?w=1000",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#080808] text-white">
      {/* Navigation */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="/" className="text-xl font-bold tracking-widest text-[#d6b36a]">
          OPEN SKY
          <span className="block text-xs tracking-[0.35em] text-white">
            PHOTOGRAPHY
          </span>
        </a>

        <div className="flex items-center gap-5 text-sm">
          <a href="#services" className="hidden hover:text-[#d6b36a] sm:block">
            Services
          </a>
          <a href="#contact" className="hidden hover:text-[#d6b36a] sm:block">
            Contact
          </a>
          <a
            href="/login"
            className="rounded-full border border-[#d6b36a] px-5 py-2 text-[#d6b36a] hover:bg-[#d6b36a] hover:text-black"
          >
            Admin Login
          </a>
        </div>
      </nav>

      {/* Hero */}
      <section
        className="relative flex min-h-[650px] items-center justify-center bg-cover bg-center px-6 text-center"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,0,0,.45),rgba(0,0,0,.8)),url('https://images.unsplash.com/photo-1519741497674-611481863552?w=2000')",
        }}
      >
        <div className="max-w-4xl">
          <p className="mb-6 text-sm uppercase tracking-[0.4em] text-[#e0bd78]">
            Wedding Photography & Cinematography
          </p>

          <h1 className="text-5xl font-bold leading-tight md:text-7xl">
            Every Moment
            <span className="block text-[#e0bd78]">Tells a Story</span>
          </h1>

          <p className="mx-auto mt-7 max-w-2xl text-base leading-8 text-gray-200 md:text-lg">
            We capture your beautiful wedding moments and turn them into
            memories that last forever.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a
              href="https://wa.me/916299844034"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#d6b36a] px-8 py-4 font-bold text-black transition hover:bg-white"
            >
              Book Your Shoot
            </a>

            <a
              href="#services"
              className="rounded-full border border-white px-8 py-4 font-semibold transition hover:bg-white hover:text-black"
            >
              Explore Our Work
            </a>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-5xl px-6 py-24 text-center">
        <p className="mb-4 text-sm tracking-[0.35em] text-[#d6b36a]">
          WELCOME TO OPEN SKY
        </p>

        <h2 className="text-3xl font-bold md:text-5xl">
          We Capture Emotions,
          <span className="block text-[#d6b36a]">Not Just Photographs</span>
        </h2>

        <p className="mx-auto mt-7 max-w-3xl leading-8 text-gray-400">
          From the first smile to the most unforgettable wedding moments,
          Open Sky Photography captures every beautiful detail with creativity,
          passion and perfection.
        </p>
      </section>

      {/* Services */}
      <section id="services" className="bg-[#111111] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-sm tracking-[0.35em] text-[#d6b36a]">
              WHAT WE DO
            </p>
            <h2 className="text-3xl font-bold md:text-5xl">
              Our Photography Services
            </h2>
          </div>

          <div className="grid gap-8 md:grid-cols-3">
            {services.map((service) => (
              <article
                key={service.title}
                className="group overflow-hidden rounded-2xl border border-white/10 bg-black"
              >
                <div
                  className="h-80 bg-cover bg-center transition duration-500 group-hover:scale-105"
                  style={{ backgroundImage: `url('${service.image}')` }}
                />

                <div className="relative bg-black p-6">
                  <h3 className="text-xl font-bold text-[#d6b36a]">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm text-gray-400">
                    {service.subtitle}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Gallery */}
      <section className="px-6 py-24 text-center">
        <p className="mb-4 text-sm tracking-[0.35em] text-[#d6b36a]">
          YOUR MEMORIES
        </p>

        <h2 className="text-3xl font-bold md:text-5xl">
          Your Wedding Gallery
        </h2>

        <p className="mx-auto mt-5 max-w-xl text-gray-400">
          Already our customer? Open your private wedding gallery and select
          your favourite photographs.
        </p>

        <a
          href="/customer"
          className="mt-8 inline-block rounded-full bg-[#d6b36a] px-8 py-4 font-bold text-black transition hover:bg-white"
        >
          Open Photo Selection
        </a>
      </section>

      {/* Contact */}
      <section id="contact" className="border-t border-white/10 bg-[#111111] px-6 py-20 text-center">
        <p className="mb-4 text-sm tracking-[0.35em] text-[#d6b36a]">
          LET'S CREATE MEMORIES
        </p>

        <h2 className="text-3xl font-bold md:text-5xl">
          Book Your Special Day
        </h2>

        <p className="mt-6 text-gray-400">
          Wedding Photography & Videography
        </p>

        <p className="mt-5 text-lg">
          9380315753 | 6299844034
        </p>

        <p className="mt-3 text-sm text-gray-400">
          Jehanabad · Bihar Sharif · Nalanda · Islampur
        </p>

        <a
          href="https://wa.me/916299844034"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-8 inline-block rounded-full bg-[#d6b36a] px-8 py-4 font-bold text-black hover:bg-white"
        >
          Contact on WhatsApp
        </a>
      </section>
    </main>
  );
}