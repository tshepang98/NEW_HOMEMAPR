export type PropertyType =
  | "HOUSE"
  | "APARTMENT"
  | "TOWNHOUSE"
  | "VACANT_LAND"
  | "FARM"
  | "COMMERCIAL";

export type ListingType = "FOR_SALE" | "TO_LET";

export type PropertyStatus = "ACTIVE" | "INACTIVE" | "SOLD" | "RENTED";

export interface PropertySuburb {
  id:   string;
  name: string;
  city: {
    id:   string;
    name: string;
    province: {
      id:   string;
      name: string;
    };
  };
}

export interface PropertyMedia {
  id:        string;
  url:       string;
  order?:    number;
  type?:     string;
  isPrimary?: boolean;
}

export interface PropertyAgent {
  id:        string;
  firstName: string;
  lastName:  string;
  avatarUrl: string | null;
  bio?:       string | null;
  phone:     string;
  verified:  boolean;
}

export interface PropertySummary {
  id:            string;
  title:         string;
  description?:  string;
  price:         number | string;
  type:          PropertyType;
  listingType?:  ListingType;
  status:        PropertyStatus;
  viewCount?:    number | null;
  bedrooms:      number | null;
  bathrooms:     number | null;
  parkingSpaces: number | null;
  size:          number | null;
  latitude:      number | null;
  longitude:     number | null;
  suburb:        PropertySuburb | null;
  media:         PropertyMedia[];
  agentId:       string;
  agent?:        PropertyAgent;
  tier?:         string;
  createdAt:     string;
  updatedAt:     string;

  // Legacy fallback fields
  propertyType?: PropertyType;
  floorSize?:    number | null;
  parkingSpots?: number | null;
  primaryImage?: string | null;
  location?: {
    suburb:    string;
    city:      string;
    province:  string;
    latitude:  number;
    longitude: number;
    address?:  string;
  };
}

export type Property = PropertySummary;

export interface PropertyMeta {
  total:      number;
  page:       number;
  limit:      number;
  totalPages: number;
  hasNext:    boolean;
  hasPrev:    boolean;
}

export interface PropertyQueryParams {
  page?:         number;
  limit?:        number;
  search?:       string;
  listingType?:  ListingType | "";
  type?: PropertyType | "";
  minPrice?:     number | "";
  maxPrice?:     number | "";
  bedrooms?:     number | "";
  city?:         string;
  province?:     string;
  suburb?:       string;
  suburbId?:     string;
  lat?:          number;
  lng?:          number;
  radius?:       number;
}

export interface CreatePropertyRequest {
  title:         string;
  description:   string;
  price:         number;
  listingType?:  ListingType;
  type?:         PropertyType;
  propertyType?: PropertyType;
  bedrooms?:     number;
  bathrooms?:    number;
  parkingSpots?: number;
  floorSize?:    number;
  erfSize?:      number;
  address?:      string;
  suburb?:       string;
  city?:         string;
  province?:     string;
  postalCode?:   string;
  suburbId?:     string;
  latitude?:     number;
  longitude?:    number;
}

export interface PaginatedProperties {
  success: true;
  data:    PropertySummary[];
  meta:    PropertyMeta;
}

export interface SingleProperty {
  success: true;
  data:    PropertySummary;
}

export interface ApiError {
  success: false;
  message: string;
}