import { useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import * as listingService from "../services/listing.service";
import { useUiStore } from "@/shared/store/ui.store";
import type { ListingFormValues } from "../types/listing.types";

const EMPTY_FORM: ListingFormValues = {
  title:        "",
  description:  "",
  price:        "",
  listingType:  "",
  propertyType: "",
  bedrooms:     "",
  bathrooms:    "",
  parkingSpots: "",
  floorSize:    "",
  erfSize:      "",
  address:      "",
  suburb:       "",
  city:         "",
  province:     "",
  postalCode:   "",
  latitude:     "",
  longitude:    "",
};

type FieldErrors = Partial<Record<keyof ListingFormValues, string>>;

function validate(values: ListingFormValues): FieldErrors {
  const e: FieldErrors = {};
  if (!values.title.trim())        e.title        = "Title is required";
  if (!values.description.trim())  e.description  = "Description is required";
  if (!values.price)               e.price        = "Price is required";
  else if (isNaN(Number(values.price)) || Number(values.price) <= 0)
                                   e.price        = "Enter a valid price";
  if (!values.listingType)         e.listingType  = "Select a listing type";
  if (!values.propertyType)        e.propertyType = "Select a property type";
  if (!values.address.trim())      e.address      = "Address is required";
  if (!values.province)            e.province     = "Province is required";
  if (!values.city)                e.city         = "City is required";
  if (!values.suburb)              e.suburb       = "Suburb is required";
  if (!values.postalCode.trim())   e.postalCode   = "Postal code is required";
  if (!values.latitude)            e.latitude     = "Latitude is required";
  if (!values.longitude)           e.longitude    = "Longitude is required";
  return e;
}

export function useListingForm(editId?: string) {
  const router   = useRouter();
  const addToast = useUiStore((s) => s.addToast);

  const [values,   setValues]   = useState<ListingFormValues>(() => {
    // Try loading draft on first render
    return listingService.loadDraft() ?? EMPTY_FORM;
  });
  const [errors,   setErrors]   = useState<FieldErrors>({});
  const [loading,  setLoading]  = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const setField = useCallback(
    <K extends keyof ListingFormValues>(key: K, value: ListingFormValues[K]) => {
      setValues((v) => {
        const updated = { ...v, [key]: value };
        listingService.saveDraft(updated);
        return updated;
      });
      // Clear field error on change
      setErrors((e) => ({ ...e, [key]: undefined }));
    },
    []
  );

  const submit = useCallback(async () => {
    const fieldErrors = validate(values);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const { data } = editId
        ? await listingService.updateListing(editId, values)
        : await listingService.createListing(values);

      if (data.success) {
        listingService.clearDraft();
        addToast(
          editId ? "Listing updated successfully." : "Listing created successfully.",
          "success"
        );
        router.push(editId ? `/properties/${editId}` : "/my-listings");
      } else {
        setSubmitError("message" in data ? data.message : "Failed to save listing.");
      }
    } catch {
      setSubmitError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [values, editId, addToast, router]);

  const reset = useCallback(() => {
    setValues(EMPTY_FORM);
    setErrors({});
    setSubmitError(null);
    listingService.clearDraft();
  }, []);

  return {
    values,
    errors,
    loading,
    submitError,
    setField,
    submit,
    reset,
  };
}