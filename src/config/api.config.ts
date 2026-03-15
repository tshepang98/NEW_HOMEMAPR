// src/config/api.config.ts

const BASE = `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}/api/v1`;

export const API = {
  auth: {
    register: `${BASE}/auth/register`,
    login:    `${BASE}/auth/login`,
    refresh:  `${BASE}/auth/refresh`,
    logout:   `${BASE}/auth/logout`,
    me:       `${BASE}/users/me`,
  },
  users: {
    me:       `${BASE}/users/me`,
    update:   `${BASE}/users/me`,
    password: `${BASE}/users/password`,
  },
  agents: {
    create:      `${BASE}/agents`,
    list:        `${BASE}/agents`,
    byId:        (id: string) => `${BASE}/agents/${id}`,
    byIdProps:   (id: string) => `${BASE}/agents/${id}/properties`,
    update:      (id: string) => `${BASE}/agents/${id}`,
    me:          `${BASE}/agents/me`,
    dashboard:   `${BASE}/agents/me/dashboard`,
    myProps:     `${BASE}/agents/me/properties`,
    myLeads:     `${BASE}/agents/me/leads`,
  },
  agencies: {
    list:   `${BASE}/agencies`,
    byId:   (id: string) => `${BASE}/agencies/${id}`,
    create: `${BASE}/agencies`,
    update: (id: string) => `${BASE}/agencies/${id}`,
  },
  properties: {
    list:       `${BASE}/properties`,
    search:     `${BASE}/properties/search`,
    byId:       (id: string) => `${BASE}/properties/${id}`,
    myListings: `${BASE}/properties/my/listings`,
    create:     `${BASE}/properties`,
    update:     (id: string) => `${BASE}/properties/${id}`,
    status:     (id: string) => `${BASE}/properties/${id}/status`,
    reactivate: (id: string) => `${BASE}/properties/${id}/reactivate`,
    boost:      (id: string) => `${BASE}/properties/${id}/boost`,
    delete:     (id: string) => `${BASE}/properties/${id}`,
  },
  locations: {
    countries: `${BASE}/locations/countries`,
    provinces: `${BASE}/locations/provinces`,
    cities:    `${BASE}/locations/cities`,
    suburbs:   `${BASE}/locations/suburbs`,
    search:    `${BASE}/locations/search`,
  },
  leads: {
    create:       `${BASE}/leads`,
    my:           `${BASE}/leads/my`,
    byProperty:   (propertyId: string) => `${BASE}/leads/property/${propertyId}`,
    updateStatus: (id: string) => `${BASE}/leads/${id}/status`,
    delete:       (id: string) => `${BASE}/leads/${id}`,
  },
  plans: {
    list:  `${BASE}/plans`,
    byId:  (id: string) => `${BASE}/plans/${id}`,
  },
  subscriptions: {
    my:           `${BASE}/subscriptions/my`,
    listingLimit: `${BASE}/subscriptions/my/listing-limit`,
    create:       `${BASE}/subscriptions`,
    cancel:       (id: string) => `${BASE}/subscriptions/${id}/cancel`,
  },
  payments: {
    initiate: `${BASE}/payments/initiate`,
  },
  media: {
    presign: `${BASE}/media/presign`,
    confirm: `${BASE}/media/confirm`,
    delete:  (id: string) => `${BASE}/media/${id}`,
  },
  feeds: {
    list:   `${BASE}/feeds`,
    create: `${BASE}/feeds`,
    update: (id: string) => `${BASE}/feeds/${id}`,
    delete: (id: string) => `${BASE}/feeds/${id}`,
  },
  admin: {
    dashboard:      `${BASE}/admin/dashboard`,
    users:          `${BASE}/admin/users`,
    verifyUser:     (id: string) => `${BASE}/admin/users/${id}/verify`,
    userRole:       (id: string) => `${BASE}/admin/users/${id}/role`,
    deleteUser:     (id: string) => `${BASE}/admin/users/${id}`,
    agents:         `${BASE}/admin/agents`,
    verifyAgent:    (id: string) => `${BASE}/admin/agents/${id}/verify`,
    deleteAgent:    (id: string) => `${BASE}/admin/agents/${id}`,
    properties:     `${BASE}/admin/properties`,
    activateProp:   (id: string) => `${BASE}/admin/properties/${id}/activate`,
    deactivateProp: (id: string) => `${BASE}/admin/properties/${id}/deactivate`,
    restoreProp:    (id: string) => `${BASE}/admin/properties/${id}/restore`,
    leads:          `${BASE}/admin/leads`,
    subscriptions:  `${BASE}/admin/subscriptions`,
    payments:       `${BASE}/admin/payments`,
    auditLogs:      `${BASE}/admin/audit-logs`,
  },
};

export const ENDPOINTS = API;
export const API_BASE_URL = BASE;