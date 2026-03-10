export type PropertyType =
  | "HOUSE"
  | "APARTMENT"
  | "TOWNHOUSE"
  | "VACANT_LAND"
  | "FARM"
  | "COMMERCIAL";

export type ListingType = "FOR_SALE" | "TO_LET";

export interface ListingFormValues {
  // Basic
  title:        string;
  description:  string;
  price:        string;
  listingType:  ListingType | "";
  propertyType: PropertyType | "";

  // Features
  bedrooms:     string;
  bathrooms:    string;
  parkingSpots: string;
  floorSize:    string;
  erfSize:      string;

  // Location
  address:      string;
  suburb:       string;
  city:         string;
  province:     string;
  postalCode:   string;
  latitude:     string;
  longitude:    string;
}

export interface DraftPhoto {
  id:       string;        // temp client-side id
  file:     File;
  preview:  string;        // object URL
  uploaded: boolean;
  mediaId?: string;        // set after backend save
  url?:     string;        // set after S3 upload
}

export const PROPERTY_TYPE_OPTIONS = [
  { value: "HOUSE",       label: "House"        },
  { value: "APARTMENT",   label: "Apartment"    },
  { value: "TOWNHOUSE",   label: "Townhouse"    },
  { value: "VACANT_LAND", label: "Vacant Land"  },
  { value: "FARM",        label: "Farm"         },
  { value: "COMMERCIAL",  label: "Commercial"   },
] as const;

export const LISTING_TYPE_OPTIONS = [
  { value: "FOR_SALE", label: "For Sale" },
  { value: "TO_LET",   label: "To Let"   },
] as const;