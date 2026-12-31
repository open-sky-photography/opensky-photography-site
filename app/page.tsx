const services = [
  {
    title: "Wedding Photography",
    subtitle: "Beautiful moments, captured forever",
    image: "/images/wedding-portfolio-1.png",
  },
  {
    title: "Wedding Cinematography",
    subtitle: "Your story in cinematic frames",
    image: "/images/wedding-portfolio-2.png",
  },
  {
    title: "Pre Wedding Shoot",
    subtitle: "Celebrate your love story",
    image: "/images/wedding-portfolio-3.png",
  },
];

export default function HomePage() {
  return (
    <main className="min-h-screen overflow-hidden bg-[#080808] text-white">
      {/* Navigation */}
      <header className="relative z-20 border-b border-[#c9a45c]/20 bg-black/90">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <a href="/" className="leading-tight">
            <span className="block text-xl font-bold tracking-[0.18em] text-[#d7b56d] sm:text-2xl">
              OPEN SKY
            </span>
            <span className="text-[10px] tracking-[0.38em] text-white sm:text-xs">
              PHOTOGRAPHY
            </span>
          </a>

          <nav className="hidden items-center gap-8 text-sm text-white/80 md:flex">
            <a href="#home" className="transition hover:text-[#d7b56d]">
              Home
            </a>
            <a href="#about" className="transition hover:text-[#d7b56d]">
              About
            </a>
            <a href="#services" className="transition hover:text-[#d7b56d]">
              Services
            </a>
            <a href="#contact" className="transition hover:text-[#d7b56d]">
              Contact
            </a>
          </nav>

          <a
            href="/login"
            className="rounded-full border border-[#c9a45c] px-4 py-2 text-xs font-semibold text-[#d7b56d] transition hover:bg-[#c9a45c] hover:text-black sm:px-6 sm:text-sm"
          >
            Admin Login
          </a>
        </div>
      </header>

      {/* Hero */}
      <section
        id="home"
        className="relative flex min-h-[650px] items-center bg-cover bg-center sm:min-h-[760px]"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(0,0,0,0.88), rgba(0,0,0,0.48), rgba(0,0,0,0.18)), url('/images/wedding-hero.webp')",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-black/20" />

        <div className="relative mx-auto w-full max-w-7xl px-6 py-24">
          <div className="max-w-3xl">
            <p className="mb-5 text-xs font-semibold uppercase tracking-[0.45em] text-[#d7b56d] sm:text-sm">
              Wedding Photography & Videography
            </p>

            <h1 className="text-5xl font-bold leading-[1.08] sm:text-7xl lg:text-8xl">
              Every Moment
              <span className="mt-2 block text-[#d7b56d]">
                Tells a Story
              </span>
            </h1>

            <p className="mt-7 max-w-xl text-base leading-8 text-white/75 sm:text-lg">
              We capture your beautiful wedding moments and turn them into
              memories that stay with you forever.
            </p>

            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="https://wa.me/916299844034"
                target="_blank"
                rel="noreferrer"
                className="rounded-full bg-[#c9a45c] px-8 py-4 text-sm font-bold text-black transition hover:bg-[#e2c47f]"
              >
                Book Your Shoot
              </a>

              <a
                href="#portfolio"
                className="rounded-full border border-white/60 px-8 py-4 text-sm font-semibold transition hover:border-[#d7b56d] hover:text-[#d7b56d]"
              >
                Explore Our Work
              </a>
            </div>
          </div>
        </div>

        <div className="absolute bottom-8 right-6 hidden text-right md:block">
          <p className="text-xs tracking-[0.35em] text-[#d7b56d]">
            CAPTURING LOVE
          </p>
          <p className="mt-2 text-xs tracking-[0.2em] text-white/60">
            CREATING MEMORIES
          </p>
        </div>
      </section>

      {/* About */}
      <section id="about" className="mx-auto max-w-7xl px-6 py-24">
        <div className="grid items-center gap-12 md:grid-cols-2">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.4em] text-[#d7b56d]">
              About Open Sky
            </p>

            <h2 className="text-4xl font-bold leading-tight sm:text-5xl">
              Your Story.
              <span className="block text-[#d7b56d]">Our Passion.</span>
            </h2>

            <p className="mt-7 leading-8 text-white/65">
              At Open Sky Photography, we believe every wedding has a unique
              story. Our aim is to capture every emotion, every celebration
              and every special moment with creativity and care.
            </p>

            <p className="mt-4 leading-8 text-white/65">
              From wedding photography to cinematic films and pre-wedding
              shoots, we help you preserve memories for a lifetime.
            </p>

            <a
              href="https://wa.me/916299844034"
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-block border-b border-[#d7b56d] pb-2 text-sm font-semibold text-[#d7b56d]"
            >
              Talk To Our Team →
            </a>
          </div>

          <div className="relative">
            <div className="absolute -bottom-4 -right-4 h-full w-full border border-[#c9a45c]/50" />
            <img
              src="/images/wedding-portfolio-1.png"
              alt="Open Sky wedding photography"
              className="relative h-[420px] w-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Services */}
      <section id="services" className="bg-[#101010] px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-14 text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.4em] text-[#d7b56d]">
              What We Do
            </p>
            <h2 className="text-4xl font-bold sm:text-5xl">
              Our <span className="text-[#d7b56d]">Services</span>
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/55">
              Every celebration deserves to be remembered beautifully.
            </p>
          </div>

          <div className="grid gap-7 md:grid-cols-3">
            {services.map((service) => (
              <div
                key={service.title}
                className="group overflow-hidden border border-white/10 bg-[#080808]"
              >
                <div className="overflow-hidden">
                  <img
                    src={service.image}
                    alt={service.title}
                    className="h-[340px] w-full object-cover transition duration-700 group-hover:scale-105"
                  />
                </div>

                <div className="p-7">
                  <h3 className="text-xl font-bold text-[#d7b56d]">
                    {service.title}
                  </h3>
                  <p className="mt-3 text-sm text-white/55">
                    {service.subtitle}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Portfolio */}
      <section id="portfolio" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-12 text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.4em] text-[#d7b56d]">
            Our Photography
          </p>
          <h2 className="text-4xl font-bold sm:text-5xl">
            Beautiful <span className="text-[#d7b56d]">Memories</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[
            "/images/wedding-hero.webp",
            "/images/wedding-portfolio-1.png",
            "/images/wedding-portfolio-2.png",
            "/images/wedding-portfolio-3.png",
          ].map((image, index) => (
            <div
              key={image}
              className={`group overflow-hidden ${
                index === 0 ? "sm:col-span-2 lg:col-span-2" : ""
              }`}
            >
              <img
                src={image}
                alt={`Open Sky wedding portfolio ${index + 1}`}
                className="h-[300px] w-full object-cover transition duration-700 group-hover:scale-105 sm:h-[360px]"
              />
            </div>
          ))}
        </div>
      </section>

      {/* Customer Gallery */}
      <section className="border-y border-[#c9a45c]/20 bg-[#111] px-6 py-20 text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.4em] text-[#d7b56d]">
          For Our Customers
        </p>

        <h2 className="text-3xl font-bold sm:text-5xl">
          Your Wedding <span className="text-[#d7b56d]">Gallery</span>
        </h2>

        <p className="mx-auto mt-5 max-w-xl leading-7 text-white/60">
          Open your private gallery using your access code, view your photos
          and select your favourite memories.
        </p>

        <a
          href="/customer"
          className="mt-8 inline-block rounded-full bg-[#c9a45c] px-9 py-4 text-sm font-bold text-black transition hover:bg-[#e2c47f]"
        >
          Open Customer Gallery
        </a>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-7xl px-6 py-24">
        <div className="text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.4em] text-[#d7b56d]">
            Get In Touch
          </p>

          <h2 className="text-4xl font-bold sm:text-5xl">
            Let’s Capture Your <span className="text-[#d7b56d]">Story</span>
          </h2>

          <p className="mt-6 text-white/60">
            Make your special moments unforgettable with Open Sky Photography.
          </p>

          <div className="mt-10 flex flex-col items-center gap-4 text-white/80">
            <a href="tel:9380315753" className="hover:text-[#d7b56d]">
              9380315753
            </a>
            <a href="tel:6299844034" className="hover:text-[#d7b56d]">
              6299844034
            </a>
            <p className="text-sm">
              Jehanabad · Bihar Sharif · Nalanda · Islampur
            </p>
          </div>

          <a
            href="https://wa.me/916299844034"
            target="_blank"
            rel="noreferrer"
            className="mt-9 inline-block rounded-full border border-[#c9a45c] px-9 py-4 text-sm font-bold text-[#d7b56d] transition hover:bg-[#c9a45c] hover:text-black"
          >
            Message Open Sky Photography on WhatsApp
          </a>
        </div>
      </section>

      {/* Bottom */}
      <footer className="border-t border-white/10 bg-black px-6 py-8 text-center">
        <p className="text-sm font-bold tracking-[0.25em] text-[#d7b56d]">
          OPEN SKY PHOTOGRAPHY
        </p>
        <p className="mt-3 text-xs text-white/40">
          Wedding Photography & Videography
        </p>
      </footer>
    </main>
  );
}