// src/config/api.config.ts

const BASE = `${process.env.NEXT_PUBLIC_API_URL??"http://localhost:3001"}/api/v1`;

export const API = {
  auth: {
    register: `${BASE}/auth/register`,
    login:    `${BASE}/auth/login`,
    refresh:  `${BASE}/auth/refresh`,
    logout:   `${BASE}/auth/logout`,
  },
  users: {
    me:       `${BASE}/users/me`,
    update:   `${BASE}/users/me`,
    password: `${BASE}/users/password`,
  },
  agents: {
    create:    `${BASE}/agents`,
    list:      `${BASE}/agents`,
    byId:      (id: string) => `${BASE}/agents/${id}`,
    byIdProps: (id: string) => `${BASE}/agents/${id}/properties`,
    update:    (id: string) => `${BASE}/agents/${id}`,
    me:        `${BASE}/agents/me`,
    dashboard: `${BASE}/agents/me/dashboard`,
    myProps:   `${BASE}/agents/me/properties`,
    myLeads:   `${BASE}/agents/me/leads`,
    avatarPresign: `${BASE}/agents/me/avatar/presign`,
    avatarSave:    `${BASE}/agents/me/avatar`,
  },
  agencies: {
    list:   `${BASE}/agencies`,
    byId:   (id: string) => `${BASE}/agencies/${id}`,
    create: `${BASE}/agencies`,
    update: (id: string) => `${BASE}/agencies/${id}`,
  },
  properties: {
    list:         `${BASE}/properties`,
    search:       `${BASE}/properties/search`,
    autocomplete: `${BASE}/properties/autocomplete`,
    myListings:   `${BASE}/properties/my/listings`,
    byId:         (id: string) => `${BASE}/properties/${id}`,
    create:       `${BASE}/properties`,
    update:       (id: string) => `${BASE}/properties/${id}`,
    status:       (id: string) => `${BASE}/properties/${id}/status`,
    reactivate:   (id: string) => `${BASE}/properties/${id}/reactivate`,
    boost:        (id: string) => `${BASE}/properties/${id}/boost`,
    view:         (id: string) => `${BASE}/properties/${id}/view`,
    delete:       (id: string) => `${BASE}/properties/${id}`,
  },
  locations: {
    countries:   `${BASE}/locations/countries`,
    provincesByCountry: (countryId: string) => `${BASE}/locations/countries/${countryId}/provinces`,
    citiesByProvince:   (provinceId: string) => `${BASE}/locations/provinces/${provinceId}/cities`,
    suburbsByCity:      (cityId: string) => `${BASE}/locations/cities/${cityId}/suburbs`,
    suburbSearch:       `${BASE}/locations/suburbs/search`,
    citySearch:         `${BASE}/locations/cities/search`,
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
    history:      `${BASE}/subscriptions/my/history`,
    listingLimit: `${BASE}/subscriptions/my/listing-limit`,
    create:       `${BASE}/subscriptions`,
    cancel:       (id: string) => `${BASE}/subscriptions/${id}/cancel`,
  },
  payments: {
    initiate: `${BASE}/payments/initiate`,
  },
  media: {
    byProperty: (propertyId: string) => `${BASE}/media/property/${propertyId}`,
    presign:    `${BASE}/media/presign`,
    save:       `${BASE}/media/save`,       // was /media/confirm — now /media/save
    delete:     (id: string) => `${BASE}/media/${id}`,
  },
  feeds: {
    list:   `${BASE}/feeds`,
    create: `${BASE}/feeds`,
    update: (id: string) => `${BASE}/feeds/${id}`,
    delete: (id: string) => `${BASE}/feeds/${id}`,
  },
  admin: {
    dashboard:      `${BASE}/admin/dashboard`,
    // Users
    users:          `${BASE}/admin/users`,
    userById:       (id: string) => `${BASE}/admin/users/${id}`,
    verifyUser:     (id: string) => `${BASE}/admin/users/${id}/verify`,
    userRole:       (id: string) => `${BASE}/admin/users/${id}/role`,
    deleteUser:     (id: string) => `${BASE}/admin/users/${id}`,
    // Agents
    agents:         `${BASE}/admin/agents`,
    verifyAgent:    (id: string) => `${BASE}/admin/agents/${id}/verify`,
    deleteAgent:    (id: string) => `${BASE}/admin/agents/${id}`,
    // Properties
    properties:     `${BASE}/admin/properties`,
    activateProp:   (id: string) => `${BASE}/admin/properties/${id}/activate`,
    deactivateProp: (id: string) => `${BASE}/admin/properties/${id}/deactivate`,
    restoreProp:    (id: string) => `${BASE}/admin/properties/${id}/restore`,
    // Plans
    plans:          `${BASE}/admin/plans`,
    createPlan:     `${BASE}/admin/plans`,
    updatePlan:     (id: string) => `${BASE}/admin/plans/${id}`,
    // Other
    leads:          `${BASE}/admin/leads`,
    subscriptions:  `${BASE}/admin/subscriptions`,
    payments:       `${BASE}/admin/payments`,
    auditLogs:      `${BASE}/admin/audit-logs`,
    notifications:  `${BASE}/admin/notifications`,
  },
};

export const ENDPOINTS    = API;
export const API_BASE_URL = BASE;