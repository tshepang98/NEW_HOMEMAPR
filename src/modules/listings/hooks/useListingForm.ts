// src/modules/listings/hooks/useListingForm.ts

import { useState, useCallback } from "react";
import { useRouter }             from "next/navigation";
import * as listingService       from "../services/listing.service";
import { useUiStore }            from "@/shared/store/ui.store";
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
  postalCode:   "",
  latitude:     null,
  longitude:    null,
  provinceId:   "",
  provinceName: "",
  cityId:       "",
  cityName:     "",
  suburbId:     "",
  suburbName:   "",
};

type FieldErrors = Partial<Record<keyof ListingFormValues, string>>;

function validate(values: ListingFormValues): FieldErrors {
  const e: FieldErrors = {};
  if (!values.title.trim())       e.title        = "Title is required";
  if (!values.description.trim()) e.description  = "Description is required";
  if (!values.price)              e.price        = "Price is required";
  else if (isNaN(Number(values.price)) || Number(values.price) <= 0)
                                  e.price        = "Enter a valid price";
  if (!values.listingType)        e.listingType  = "Select a listing type";
  if (!values.propertyType)       e.propertyType = "Select a property type";
  if (!values.address.trim())     e.address      = "Address is required";
  if (!values.provinceId)         e.provinceId   = "Province is required";
  if (!values.cityId)             e.cityId       = "City is required";
  if (!values.suburbId)           e.suburbId     = "Suburb is required";
  if (!values.postalCode.trim())  e.postalCode   = "Postal code is required";
  return e;
}

export function useListingForm(editId?: string) {
  const router   = useRouter();
  const addToast = useUiStore((s) => s.addToast);

  const [values,      setValues]      = useState<ListingFormValues>(() => {
    const loaded = listingService.loadDraft();
    return loaded ? { ...EMPTY_FORM, ...loaded } : EMPTY_FORM;
  });
  const [errors,      setErrors]      = useState<FieldErrors>({});
  const [loading,     setLoading]     = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  // After successful create we expose the propertyId for photo upload
  const [createdId,   setCreatedId]   = useState<string | null>(null);

  const setField = useCallback(
    <K extends keyof ListingFormValues>(key: K, value: ListingFormValues[K]) => {
      setValues((v) => {
        const updated = { ...v, [key]: value };
        listingService.saveDraft(updated);
        return updated;
      });
      setErrors((e) => ({ ...e, [key]: undefined }));
    },
    []
  );

  const submit = useCallback(async () => {
    const fieldErrors = validate(values);
    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors);
      return null;
    }

    setLoading(true);
    setSubmitError(null);

    try {
      const { data } = editId
        ? await listingService.updateListing(editId, values)
        : await listingService.createListing(values);

      const d = data as Record<string, unknown>;

      if (d?.success === true) {
        listingService.clearDraft();
        const propertyId = (d.data as Record<string, unknown>)?.id as string | undefined;
        if (!editId && propertyId) setCreatedId(propertyId);
        addToast(
          editId ? "Listing updated successfully." : "Listing created successfully.",
          "success"
        );
        if (editId) router.push(`/properties/${editId}`);
        return propertyId ?? null;
      } else {
        const message = (d?.message as string | undefined) ?? "Failed to save listing.";
        const validationErrors = (d as { errors?: unknown }).errors as
          | Array<{ field?: string; message?: string }>
          | undefined;

        if (Array.isArray(validationErrors) && validationErrors.length > 0) {
          const first = validationErrors
            .slice(0, 3)
            .map((e) => `${e.field ?? "field"}: ${e.message ?? "Invalid value"}`);
          const moreCount = validationErrors.length - first.length;
          setSubmitError(
            moreCount > 0 ? `${message} (${first.join(", ")} + ${moreCount} more)` : `${message} (${first.join(", ")})`
          );
        } else {
          setSubmitError(message);
        }
        return null;
      }
    } catch {
      setSubmitError("Something went wrong. Please try again.");
      return null;
    } finally {
      setLoading(false);
    }
  }, [values, editId, addToast, router]);

  const reset = useCallback(() => {
    setValues(EMPTY_FORM);
    setErrors({});
    setSubmitError(null);
    setCreatedId(null);
    listingService.clearDraft();
  }, []);

  return {
    values,
    errors,
    loading,
    submitError,
    createdId,
    setField,
    submit,
    reset,
  };
}