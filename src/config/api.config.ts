const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const V1   = `${BASE}/api/v1`;

export const API = {
  auth: {
    register: `${V1}/auth/register`,
    login:    `${V1}/auth/login`,
    logout:   `${V1}/auth/logout`,
    refresh:  `${V1}/auth/refresh`,
    me:       `${V1}/auth/me`,
  },

  properties: {
    list:       `${V1}/properties`,
    search:     `${V1}/properties/search`,
    myListings: `${V1}/properties/my/listings`,
    create:     `${V1}/properties`,
    byId:       (id: string) => `${V1}/properties/${id}`,
    update:     (id: string) => `${V1}/properties/${id}`,
    delete:     (id: string) => `${V1}/properties/${id}`,
  },

  media: {
    presign: `${V1}/media/presign`,
    save:    `${V1}/media/save`,
    delete:  (id: string) => `${V1}/media/${id}`,
  },

  plans: {
    list: `${V1}/plans`,
  },

  subscriptions: {
    my:           `${V1}/subscriptions/my`,
    listingLimit: `${V1}/subscriptions/my/listing-limit`,
    cancel:       `${V1}/subscriptions/my/cancel`,
  },

  payments: {
    initiate: `${V1}/payments/initiate`,
    history:  `${V1}/payments/history`,
  },

  leads: {
    list:     `${V1}/leads`,
    create:   `${V1}/leads`,
    updateStatus: (id: string) => `${V1}/leads/${id}/status`,
  },

  locations: {
    provinces:     `${V1}/locations/provinces`,
    cities:        `${V1}/locations/cities`,
    suburbs:       `${V1}/locations/suburbs`,
    searchSuburbs: (q: string) => `${V1}/locations/suburbs/search?q=${encodeURIComponent(q)}`,
    searchCities:  (q: string) => `${V1}/locations/cities/search?q=${encodeURIComponent(q)}`,
  },

  agents: {
    me:      `${V1}/agents/me`,
    list:    `${V1}/agents`,
    create:  `${V1}/agents`,
    byId:    (id: string) => `${V1}/agents/${id}`,
    update:  (id: string) => `${V1}/agents/${id}`,
  },
};