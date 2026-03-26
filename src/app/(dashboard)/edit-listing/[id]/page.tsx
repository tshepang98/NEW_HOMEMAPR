// src/app/(dashboard)/edit-listing/[id]/page.tsx
// Next.js 16: params is a Promise and must be awaited.

import ListingForm from "@/modules/listings/components/ListingForm";

export default async function EditListingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ListingForm editId={id} />;
}