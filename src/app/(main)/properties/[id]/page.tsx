// src/app/(main)/properties/[id]/page.tsx
// generateMetadata runs server-side — fetches property for SEO tags.
// The client component below handles the interactive UI.

import type { Metadata } from "next";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001";

// ─── Server-side metadata generation ─────────────────────────────────────
// Next.js calls this before rendering — uses it for <title>, <meta>, OG tags

export async function generateMetadata(
  { params }: { params: Promise<{ id: string }> }
): Promise<Metadata> {
  try {
    const { id } = await params;
    const res  = await fetch(`${API_BASE}/api/v1/properties/${id}`, {
      next: { revalidate: 300 }, // cache for 5 minutes
    });
    const json = await res.json();

    if (!json?.success || !json?.data) {
      return { title: "Property — HomeMapr" };
    }

    const p        = json.data;
    const price    = Number(p.price);
    const priceStr = price >= 1_000_000
      ? `R${(price / 1_000_000).toFixed(price % 1_000_000 === 0 ? 0 : 1)}m`
      : `R${(price / 1_000).toFixed(0)}k`;

    const location = [
      p.suburb?.name,
      p.suburb?.city?.name,
      p.suburb?.city?.province?.name,
    ].filter(Boolean).join(", ");

    const specs = [
      p.bedrooms  ? `${p.bedrooms} bed`  : null,
      p.bathrooms ? `${p.bathrooms} bath` : null,
    ].filter(Boolean).join(", ");

    const title       = `${p.title} — ${priceStr}${location ? ` in ${location}` : ""}`;
    const description = p.description
      ? p.description.slice(0, 155)
      : `${specs ? specs + " " : ""}${p.type?.toLowerCase() ?? "property"} ${p.listingType === "TO_LET" ? "to let" : "for sale"}${location ? ` in ${location}` : ""}. Listed on HomeMapr.`;

    const coverImage = p.media?.[0]?.url;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        type:   "website",
        locale: "en_ZA",
        url:    `https://homemapr.co.za/properties/${id}`,
        siteName: "HomeMapr",
        ...(coverImage ? {
          images: [{ url: coverImage, width: 1200, height: 630, alt: p.title }],
        } : {}),
      },
      twitter: {
        card:        "summary_large_image",
        title,
        description,
        ...(coverImage ? { images: [coverImage] } : {}),
      },
      alternates: {
        canonical: `https://homemapr.co.za/properties/${id}`,
      },
    };
  } catch {
    return { title: "Property — HomeMapr" };
  }
}

// ─── Client component ─────────────────────────────────────────────────────
// The interactive page is in _PropertyDetailClient.tsx
// This keeps the file a server component so generateMetadata works.

export { default } from "./_PropertyDetailClient";