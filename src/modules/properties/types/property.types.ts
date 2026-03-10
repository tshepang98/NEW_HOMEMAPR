export type PropertyType =
  | "HOUSE"
  | "APARTMENT"
  | "TOWNHOUSE"
  | "VACANT_LAND"
  | "FARM"
  | "COMMERCIAL";

export type ListingType = "FOR_SALE" | "TO_LET";

export type PropertyStatus = "ACTIVE" | "INACTIVE" | "SOLD" | "RENTED";

export interface PropertyLocation {
  address:    string;
  suburb:     string;
  city:       string;
  province:   string;
  postalCode: string;
  latitude:   number;
  longitude:  number;
}

export interface PropertyMedia {
  id:       string;
  url:      string;
  order:    number;
  isPrimary: boolean;
}

export interface Property {
  id:           string;
  title:        string;
  description:  string;
  price:        number;
  listingType:  ListingType;
  propertyType: PropertyType;
  status:       PropertyStatus;
  bedrooms:     number | null;
  bathrooms:    number | null;
  parkingSpots: number | null;
  floorSize:    number | null;
  erfSize:      number | null;
  location:     PropertyLocation;
  media:        PropertyMedia[];
  agentId:      string;
  createdAt:    string;
  updatedAt:    string;
}

export interface PropertySummary {
  id:           string;
  title:        string;
  price:        number;
  listingType:  ListingType;
  propertyType: PropertyType;
  status:       PropertyStatus;
  bedrooms:     number | null;
  bathrooms:    number | null;
  floorSize:    number | null;
  location:     Pick<PropertyLocation, "suburb" | "city" | "province" | "latitude" | "longitude">;
  primaryImage: string | null;
  agentId:      string;
  createdAt:    string;
}

export interface PropertyQueryParams {
  page?:         number;
  limit?:        number;
  search?:       string;
  listingType?:  ListingType | "";
  propertyType?: PropertyType | "";
  minPrice?:     number | "";
  maxPrice?:     number | "";
  bedrooms?:     number | "";
  city?:         string;
  province?:     string;
  suburb?:       string;
  lat?:          number;
  lng?:          number;
  radius?:       number;
}

export interface CreatePropertyRequest {
  title:        string;
  description:  string;
  price:        number;
  listingType:  ListingType;
  propertyType: PropertyType;
  bedrooms?:    number;
  bathrooms?:   number;
  parkingSpots?: number;
  floorSize?:   number;
  erfSize?:     number;
  address:      string;
  suburb:       string;
  city:         string;
  province:     string;
  postalCode:   string;
  latitude:     number;
  longitude:    number;
}

export interface PaginatedProperties {
  success: true;
  data: {
    properties: PropertySummary[];
    total:      number;
    page:       number;
    limit:      number;
    totalPages: number;
  };
}

export interface SingleProperty {
  success: true;
  data:    Property;
}

export interface ApiError {
  success: false;
  message: string;
}