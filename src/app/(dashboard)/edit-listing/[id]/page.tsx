// src/app/(dashboard)/edit-listing/[id]/page.tsx
import ListingForm from "@/modules/listings/components/ListingForm";

export default function EditListingPage({ params }: { params: { id: string } }) {
  return <ListingForm editId={params.id} />;
}