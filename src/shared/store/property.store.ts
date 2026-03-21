import { create } from "zustand";
import type { PropertyQueryParams, ListingType, PropertyType } from "@/modules/properties/types/property.types";

interface PropertyFilters {
  search:       string;
  listingType:  ListingType | "";
  propertyType: PropertyType | "";
  minPrice:     number | "";
  maxPrice:     number | "";
  bedrooms:     number | "";
  province:     string;
  city:         string;
  suburb:       string;
}

interface MapBounds {
  lat:    number;
  lng:    number;
  radius: number;
}

interface FlyToLatLng {
  lat: number;
  lng: number;
}

interface PropertyState {
  filters:      PropertyFilters;
  mapBounds:    MapBounds | null;
  useMapBounds: boolean;
  page:         number;
  flyTo:        FlyToLatLng | null;

  setFilter:     <K extends keyof PropertyFilters>(key: K, value: PropertyFilters[K]) => void;
  setMapBounds:  (bounds: MapBounds | null) => void;
  setUseMapBounds:(v: boolean) => void;
  setPage:       (page: number) => void;
  setFlyTo:      (pos: FlyToLatLng | null) => void;
  resetFilters:  () => void;
  toQueryParams: () => PropertyQueryParams;
}

const DEFAULT_FILTERS: PropertyFilters = {
  search:       "",
  listingType:  "",
  propertyType: "",
  minPrice:     "",
  maxPrice:     "",
  bedrooms:     "",
  province:     "",
  city:         "",
  suburb:       "",
};

export const usePropertyStore = create<PropertyState>()((set, get) => ({
  filters:      DEFAULT_FILTERS,
  mapBounds:    null,
  useMapBounds: false,
  page:         1,
  flyTo:        null,

  setFilter: (key, value) =>
    set((s) => ({ filters: { ...s.filters, [key]: value }, page: 1 })),

  setMapBounds: (bounds) => set({ mapBounds: bounds }),

  setUseMapBounds: (v) => set({ useMapBounds: v }),

  setPage: (page) => set({ page }),

  setFlyTo: (pos) => set({ flyTo: pos }),

  resetFilters: () => set({ filters: DEFAULT_FILTERS, page: 1 }),

  toQueryParams: () => {
    const { filters, page, mapBounds, useMapBounds } = get();
    const params: PropertyQueryParams = { page, limit: 12 };

    if (filters.search)       params.search       = filters.search;
    if (filters.listingType)  params.listingType  = filters.listingType;
    if (filters.propertyType) params.type = filters.propertyType;
    if (filters.minPrice)     params.minPrice     = filters.minPrice;
    if (filters.maxPrice)     params.maxPrice     = filters.maxPrice;
    if (filters.bedrooms)     params.bedrooms     = filters.bedrooms;
    if (filters.province)     params.province     = filters.province;
    if (filters.city)         params.city         = filters.city;
    if (filters.suburb)       params.suburb       = filters.suburb;

    if (useMapBounds && mapBounds) {
      params.lat    = mapBounds.lat;
      params.lng    = mapBounds.lng;
      params.radius = mapBounds.radius;
    }

    return params;
  },
}));