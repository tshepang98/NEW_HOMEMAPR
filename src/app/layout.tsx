// src/app/layout.tsx
import type { Metadata, Viewport } from "next";
import { Fraunces, DM_Sans } from "next/font/google";
import "./globals.css";

const fraunces = Fraunces({
  variable:  "--font-fraunces",
  subsets:   ["latin"],
  axes:      ["opsz"],
  display:   "swap",
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets:  ["latin"],
  display:  "swap",
});

export const metadata: Metadata = {
  title: {
    default:  "HomeMapr — Find Your Home in South Africa",
    template: "%s — HomeMapr",
  },
  description:
    "South Africa's property search platform. Find houses, apartments and land for sale or to let across Gauteng, Western Cape, KwaZulu-Natal and more.",
  keywords: ["property", "real estate", "South Africa", "houses for sale", "apartments to let", "HomeMapr"],
  authors:  [{ name: "HomeMapr" }],
  creator:  "HomeMapr",
  metadataBase: new URL("https://homemapr.co.za"),
  openGraph: {
    type:      "website",
    locale:    "en_ZA",
    url:       "https://homemapr.co.za",
    siteName:  "HomeMapr",
    title:     "HomeMapr — Find Your Home in South Africa",
    description: "South Africa's property search platform.",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "HomeMapr" }],
  },
  twitter: {
    card:        "summary_large_image",
    title:       "HomeMapr — Find Your Home in South Africa",
    description: "South Africa's property search platform.",
    images:      ["/og-image.png"],
  },
  robots: {
    index:  true,
    follow: true,
  },
};

export const viewport: Viewport = {
  width:        "device-width",
  initialScale: 1,
  themeColor:   "#1B4332",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-ZA" className={`${fraunces.variable} ${dmSans.variable}`}>
      <body className="antialiased bg-white text-gray-900" style={{ fontFamily: "var(--font-dm-sans), ui-sans-serif, system-ui, sans-serif" }}>
        {children}
      </body>
    </html>
  );
}