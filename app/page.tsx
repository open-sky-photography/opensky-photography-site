export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#080808] text-white">
      <header className="border-b border-[#c6a45b]/30 px-6 py-5">
        <nav className="mx-auto flex max-w-7xl items-center justify-between">
          <a href="/" className="text-xl font-bold tracking-widest text-[#d6b66e]">
            OPEN SKY
            <span className="block text-xs tracking-[0.35em] text-white">
              PHOTOGRAPHY
            </span>
          </a>
          <div className="flex gap-5 text-sm">
            <a href="/" className="hover:text-[#d6b66e]">Home</a>
            <a href="/customer" className="hover:text-[#d6b66e]">Customer Gallery</a>
            <a href="/login" className="hover:text-[#d6b66e]">Admin Login</a>
          </div>
        </nav>
      </header>

      <section
        className="relative flex min-h-[620px] items-center bg-cover bg-center px-6"
        style={{ backgroundImage: "url('/images/wedding-premium.jpg')" }}
      >
        <div className="absolute inset-0 bg-black/60" />
        <div className="relative mx-auto w-full max-w-7xl py-24">
          <p className="mb-5 text-sm tracking-[0.4em] text-[#e1c477]">
            WEDDING PHOTOGRAPHY & VIDEOGRAPHY
          </p>
          <h1 className="max-w-3xl text-5xl font-bold leading-tight md:text-7xl">
            Every Moment
            <span className="block text-[#e1c477]">Tells a Story.</span>
          </h1>
          <p className="mt-6 max-w-xl text-lg text-gray-200">
            We capture your beautiful moments and turn them into memories
            that last forever.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <a
              href="https://wa.me/916299844034"
              className="bg-[#d6b66e] px-7 py-3 font-semibold text-black"
            >
              Book Your Shoot
            </a>
            <a
              href="/customer"
              className="border border-white px-7 py-3 font-semibold"
            >
              View Customer Gallery
            </a>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 text-center">
        <p className="text-sm tracking-[0.35em] text-[#d6b66e]">ABOUT US</p>
        <h2 className="mt-4 text-3xl font-bold md:text-5xl">
          Open Sky Photography
        </h2>
        <p className="mx-auto mt-6 max-w-3xl leading-8 text-gray-300">
          Your special moments deserve to be captured beautifully. From
          weddings and pre-wedding shoots to events and cinematic films,
          we bring your memories to life with creativity and passion.
        </p>
      </section>

      <section className="border-y border-white/10 bg-[#101010] px-6 py-20">
        <div className="mx-auto max-w-7xl">
          <p className="text-center text-sm tracking-[0.35em] text-[#d6b66e]">
            WHAT WE DO
          </p>
          <h2 className="mt-4 text-center text-3xl font-bold md:text-5xl">
            Our Services
          </h2>
          <div className="mt-12 grid gap-5 md:grid-cols-3">
            {[
              "Wedding Photography",
              "Wedding Cinematography",
              "Pre-Wedding Shoot",
              "Drone Photography",
              "Engagement Photography",
              "Event Photography",
            ].map((service) => (
              <div
                key={service}
                className="border border-[#d6b66e]/30 bg-black p-8 text-center"
              >
                <h3 className="text-xl font-semibold text-[#e1c477]">
                  {service}
                </h3>
                <p className="mt-3 text-sm text-gray-400">
                  Beautifully captured. Professionally delivered.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 text-center">
        <p className="text-sm tracking-[0.35em] text-[#d6b66e]">GET IN TOUCH</p>
        <h2 className="mt-4 text-3xl font-bold md:text-5xl">
          Let&apos;s Capture Your Story
        </h2>
        <p className="mt-6 text-gray-300">
          Contact Number
        </p>
        <div className="mt-3 flex flex-wrap justify-center gap-6 text-xl font-semibold text-[#e1c477]">
          <a href="tel:9380315753">9380315753</a>
          <a href="tel:6299844034">6299844034</a>
        </div>
        <p className="mt-5 text-gray-400">
          Jehanabad Â· Bihar Sharif Â· Nalanda Â· Islampur
        </p>
        <a
          href="https://wa.me/916299844034"
          className="mt-8 inline-block bg-[#d6b66e] px-8 py-3 font-semibold text-black"
        >
          Message Us on WhatsApp
        </a>
      </section>
    </main>
  );
}

