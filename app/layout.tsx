import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SocialLinks from "../components/SocialLinks";

export const metadata: Metadata = {
  metadataBase: new URL("https://opensky-photography-site.vercel.app"),
  title: {
    default: "Open Sky Photography | Wedding Photography & Videography",
    template: "%s | Open Sky Photography",
  },
  description:
    "Open Sky Photography offers professional wedding photography, cinematic videography, pre-wedding shoots, drone photography and event photography in Bihar Sharif, Nalanda, Jehanabad and Islampur, Bihar.",
  keywords: [
    "Open Sky Photography",
    "Wedding Photography Bihar",
    "Wedding Photographer Nalanda",
    "Wedding Videography Bihar",
    "Pre Wedding Shoot",
    "Drone Photography",
    "Event Photography",
    "Bihar Sharif Photographer",
  ],
  openGraph: {
    title: "Open Sky Photography | Wedding Photography & Videography",
    description:
      "Capture your beautiful moments with Open Sky Photography. Wedding photography, cinematic films and drone shoots.",
    url: "https://opensky-photography-site.vercel.app",
    siteName: "Open Sky Photography",
    locale: "en_IN",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <main className="flex-1">{children}</main>

        <footer className="border-t border-gray-200 bg-white px-4 py-6 text-center">
          <h2 className="text-lg font-bold text-gray-900">
            OPEN SKY PHOTOGRAPHY
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Wedding Photography & Videography
          </p>

          <SocialLinks />

          <p className="text-xs text-gray-500">
            © 2027 Open Sky Photography. All Rights Reserved.
          </p>
        </footer>
      </body>
    </html>
  );
}