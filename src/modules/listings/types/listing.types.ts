// src/modules/listings/types/listing.types.ts

export type PropertyType  = "HOUSE" | "APARTMENT" | "TOWNHOUSE" | "LAND" | "COMMERCIAL";
export type ListingType   = "FOR_SALE" | "TO_LET";
export type PropertyStatus = "ACTIVE" | "DRAFT" | "SOLD" | "LET" | "EXPIRED";

export const PROPERTY_TYPE_OPTIONS: { label: string; value: PropertyType }[] = [
  { label: "House",      value: "HOUSE"      },
  { label: "Apartment",  value: "APARTMENT"  },
  { label: "Townhouse",  value: "TOWNHOUSE"  },
  { label: "Land",       value: "LAND"       },
  { label: "Commercial", value: "COMMERCIAL" },
];

export const LISTING_TYPE_OPTIONS: { label: string; value: ListingType }[] = [
  { label: "For Sale", value: "FOR_SALE" },
  { label: "To Let",   value: "TO_LET"   },
];

// Form values — uses IDs for location, no lat/lng (auto-geocoded by backend)
export interface ListingFormValues {
  title:        string;
  description:  string;
  price:        string;
  listingType:  string;
  propertyType: string;
  bedrooms:     string;
  bathrooms:    string;
  parkingSpots: string;
  floorSize:    string;
  erfSize:      string;
  address:      string;
  postalCode:   string;
  // Optional: provided when the user selects a place from Google Places.
  // If null/undefined, the backend can fall back to resolving via address/suburb.
  latitude:    number | null;
  longitude:   number | null;
  // Location — stored as IDs (sent to API) + names (for display only)
  provinceId:   string;
  provinceName: string;
  cityId:       string;
  cityName:     string;
  suburbId:     string;
  suburbName:   string;
}

export interface DraftPhoto {
  id:       string;
  file:     File;
  preview:  string;
  uploaded: boolean;
  mediaId?: string;
  url?:     string;
}