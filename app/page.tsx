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
    <main className="min-h-screen overflow-hidden bg-[#080808] text-white">
      {/* Navigation */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <a href="/" className="text-xl font-bold tracking-[0.2em] text-[#d6b36a]">
          OPEN SKY
          <span className="block text-[10px] tracking-[0.45em] text-white">
            PHOTOGRAPHY
          </span>
        </a>

        <div className="flex items-center gap-5 text-sm">
          <a href="#services" className="hidden transition hover:text-[#d6b36a] sm:block">
            Services
          </a>
          <a href="#contact" className="hidden transition hover:text-[#d6b36a] sm:block">
            Contact
          </a>
          <a
            href="/login"
            className="rounded-full border border-[#d6b36a] px-5 py-2 text-[#d6b36a] transition hover:bg-[#d6b36a] hover:text-black"
          >
            Admin Login
          </a>
        </div>
      </nav>

      {/* Premium Hero Banner */}
      <section
        className="relative flex min-h-[720px] items-center justify-center bg-cover bg-center px-6 py-24 text-center md:min-h-[820px]"
        style={{
          backgroundImage:
            "linear-gradient(90deg,rgba(0,0,0,.78),rgba(0,0,0,.35),rgba(0,0,0,.75)),linear-gradient(0deg,#080808 0%,transparent 35%),url('https://images.unsplash.com/photo-1519741497674-611481863552?w=2000')",
        }}
      >
        <div className="absolute inset-5 rounded-2xl border border-[#d6b36a]/30 md:inset-8" />

        <div className="relative z-10 mx-auto max-w-5xl">
          <div className="mb-8 inline-block border-y border-[#d6b36a]/60 px-6 py-3">
            <p className="text-xs uppercase tracking-[0.35em] text-[#e0bd78] md:text-sm">
              Wedding Photography & Cinematography
            </p>
          </div>

          <h1 className="text-5xl font-semibold leading-tight tracking-wide md:text-7xl lg:text-8xl">
            Every Moment
            <span className="mt-2 block font-serif italic text-[#e0bd78]">
              Tells a Story
            </span>
          </h1>

          <div className="mx-auto mt-8 h-[2px] w-24 bg-[#d6b36a]" />

          <p className="mx-auto mt-8 max-w-2xl text-base leading-8 text-gray-200 md:text-xl">
            We capture your beautiful wedding moments and turn them into
            timeless memories that you will cherish forever.
          </p>

          <div className="mt-12 flex flex-wrap justify-center gap-5">
            <a
              href="https://wa.me/916299844034"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full bg-[#d6b36a] px-9 py-4 font-bold text-black shadow-lg transition duration-300 hover:scale-105 hover:bg-white"
            >
              Book Your Shoot
            </a>

            <a
              href="#services"
              className="rounded-full border border-white/80 px-9 py-4 font-semibold transition duration-300 hover:border-[#d6b36a] hover:bg-[#d6b36a] hover:text-black"
            >
              Explore Our Work
            </a>
          </div>

          <p className="mt-16 text-xs tracking-[0.4em] text-[#e0bd78]">
            CREATING MEMORIES SINCE FOREVER
          </p>
        </div>

        <div className="absolute bottom-8 left-1/2 hidden -translate-x-1/2 text-xs tracking-[0.3em] text-white/60 md:block">
          SCROLL TO EXPLORE
        </div>
      </section>

      {/* About */}
      <section className="mx-auto max-w-5xl px-6 py-28 text-center">
        <p className="mb-5 text-sm tracking-[0.35em] text-[#d6b36a]">
          WELCOME TO OPEN SKY
        </p>

        <h2 className="text-3xl font-bold md:text-5xl">
          We Capture Emotions,
          <span className="mt-2 block font-serif italic text-[#d6b36a]">
            Not Just Photographs
          </span>
        </h2>

        <p className="mx-auto mt-8 max-w-3xl leading-8 text-gray-400">
          From the first smile to the most unforgettable wedding moments,
          Open Sky Photography captures every beautiful detail with creativity,
          passion and perfection.
        </p>
      </section>

      {/* Services */}
      <section id="services" className="bg-[#111111] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-4 text-sm tracking-[0.35em] text-[#d6b36a]">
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
                  className="h-80 bg-cover bg-center transition duration-700 group-hover:scale-105"
                  style={{ backgroundImage: `url('${service.image}')` }}
                />

                <div className="bg-black p-7">
                  <h3 className="text-xl font-bold text-[#d6b36a]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm text-gray-400">
                    {service.subtitle}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Customer Gallery */}
      <section className="px-6 py-28 text-center">
        <p className="mb-5 text-sm tracking-[0.35em] text-[#d6b36a]">
          YOUR MEMORIES
        </p>

        <h2 className="text-3xl font-bold md:text-5xl">
          Your Wedding Gallery
        </h2>

        <p className="mx-auto mt-6 max-w-xl leading-8 text-gray-400">
          Already our customer? Open your private wedding gallery and select
          your favourite photographs.
        </p>

        <a
          href="/customer"
          className="mt-9 inline-block rounded-full bg-[#d6b36a] px-9 py-4 font-bold text-black transition hover:scale-105 hover:bg-white"
        >
          Open Photo Selection
        </a>
      </section>

      {/* Contact */}
      <section
        id="contact"
        className="border-t border-white/10 bg-[#111111] px-6 py-24 text-center"
      >
        <p className="mb-5 text-sm tracking-[0.35em] text-[#d6b36a]">
          LET'S CREATE MEMORIES
        </p>

        <h2 className="text-3xl font-bold md:text-5xl">
          Book Your Special Day
        </h2>

        <p className="mt-7 text-gray-400">
          Wedding Photography & Videography
        </p>

        <p className="mt-6 text-xl font-semibold tracking-wider">
          9380315753 | 6299844034
        </p>

        <p className="mt-4 text-sm text-gray-400">
          Jehanabad · Bihar Sharif · Nalanda · Islampur
        </p>

        <a
          href="https://wa.me/916299844034"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-9 inline-block rounded-full bg-[#d6b36a] px-9 py-4 font-bold text-black transition hover:bg-white"
        >
          Contact on WhatsApp
        </a>
      </section>
    </main>
  );
}