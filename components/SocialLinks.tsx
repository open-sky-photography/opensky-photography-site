const socialLinks = [
  {
    name: "Instagram",
    icon: "📸",
    url: "https://www.instagram.com/opensky_wedding_shoot?jplx=cWhrOHkzNXNnYm0=",
  },
  {
    name: "WhatsApp",
    icon: "💬",
    url: "https://wa.me/916299844034",
  },
  {
    name: "YouTube",
    icon: "▶️",
    url: "https://www.youtube.com/@osvideography",
  },
  {
    name: "Facebook",
    icon: "📘",
    url: "https://www.facebook.com/share/1JwSsXAvmy/",
  },
  {
    name: "Google Maps",
    icon: "📍",
    url: "https://maps.app.goo.gl/aVQBK7VsXhJ4TJyD6",
  },
];

export default function SocialLinks() {
  return (
    <div className="flex flex-wrap justify-center gap-3 py-5">
      {socialLinks.map((item) => (
        <a
          key={item.name}
          href={item.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 rounded-full border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-800 transition hover:bg-gray-100"
        >
          <span>{item.icon}</span>
          <span>{item.name}</span>
        </a>
      ))}
    </div>
  );
}