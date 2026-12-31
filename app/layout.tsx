import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import SocialLinks from "../components/SocialLinks";

export const metadata: Metadata = {
  title: "Open Sky Photography",
  description: "Open Sky Photography Wedding Photo Selection Gallery",
};

export default function RootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <main className="flex-1">
          {children}
        </main>

        <footer className="border-t border-gray-200 bg-white px-4 py-6 text-center">
          <h2 className="text-lg font-bold text-gray-900">
            OPEN SKY PHOTOGRAPHY
          </h2>

          <p className="mt-1 text-sm text-gray-600">
            Wedding Photography & Videography
          </p>

          <SocialLinks />

          <p className="text-xs text-gray-500">
            © 2026 Open Sky Photography. All Rights Reserved.
          </p>
        </footer>
      </body>
    </html>
  );
}