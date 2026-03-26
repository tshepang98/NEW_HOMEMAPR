// src/config/api.config.ts
// ─────────────────────────────────────────────────────────────────────────────
// Single source of truth for every API endpoint.
// All values are functions so BASE resolves at call time (picks up env vars).
// ─────────────────────────────────────────────────────────────────────────────

const BASE = () =>
  `${process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:3001"}/api/v1`;

export const API = {

  // ── Auth ──────────────────────────────────────────────────────────────────
  auth: {
    register:       () => `${BASE()}/auth/register`,
    login:          () => `${BASE()}/auth/login`,
    refresh:        () => `${BASE()}/auth/refresh`,
    logout:         () => `${BASE()}/auth/logout`,
    me:              () => `${BASE()}/auth/me`,
    forgotPassword: () => `${BASE()}/auth/forgot-password`,
    resetPassword:  () => `${BASE()}/auth/reset-password`,
  },

  // ── Users ─────────────────────────────────────────────────────────────────
  users: {
    me:       () => `${BASE()}/users/me`,
    update:   () => `${BASE()}/users/me`,
    password: () => `${BASE()}/users/password`,
  },

  // ── Agents ────────────────────────────────────────────────────────────────
  agents: {
    list:         ()           => `${BASE()}/agents`,
    byId:         (id: string) => `${BASE()}/agents/${id}`,
    byIdProps:    (id: string) => `${BASE()}/agents/${id}/properties`,
    create:       ()           => `${BASE()}/agents`,
    update:       (id: string) => `${BASE()}/agents/${id}`,
    me:           ()           => `${BASE()}/agents/me`,
    dashboard:    ()           => `${BASE()}/agents/me/dashboard`,
    myProperties: ()           => `${BASE()}/agents/me/properties`,
    myLeads:      ()           => `${BASE()}/agents/me/leads`,
  },

  // ── Agencies ──────────────────────────────────────────────────────────────
  agencies: {
    register: ()           => `${BASE()}/agencies/register`,
    join:     ()           => `${BASE()}/agencies/join`,
    search:   ()           => `${BASE()}/agencies/search`,
    list:     ()           => `${BASE()}/agencies`,
    byId:     (id: string) => `${BASE()}/agencies/${id}`,
    update:   (id: string) => `${BASE()}/agencies/${id}`,
  },

  // ── Properties ────────────────────────────────────────────────────────────
  properties: {
    list:         ()           => `${BASE()}/properties`,
    map:          ()           => `${BASE()}/properties/map`,
    search:       ()           => `${BASE()}/properties/search`,
    autocomplete: ()           => `${BASE()}/properties/autocomplete`,
    myListings:   ()           => `${BASE()}/properties/my/listings`,
    byId:         (id: string) => `${BASE()}/properties/${id}`,
    create:       ()           => `${BASE()}/properties`,
    update:       (id: string) => `${BASE()}/properties/${id}`,
    status:       (id: string) => `${BASE()}/properties/${id}/status`,
    reactivate:   (id: string) => `${BASE()}/properties/${id}/reactivate`,
    boost:        (id: string) => `${BASE()}/properties/${id}/boost`,
    view:         (id: string) => `${BASE()}/properties/${id}/view`,
    delete:       (id: string) => `${BASE()}/properties/${id}`,
  },

  // ── Media ─────────────────────────────────────────────────────────────────
  media: {
    byProperty:      (id: string) => `${BASE()}/media/property/${id}`,
    presign:         ()           => `${BASE()}/media/presign`,
    save:            ()           => `${BASE()}/media/save`,
    delete:          (id: string) => `${BASE()}/media/${id}`,
    // Owner media — separate S3 path prefix
    ownerPresign:    ()           => `${BASE()}/media/owner/presign`,
    ownerSave:       ()           => `${BASE()}/media/owner/save`,
    byOwnerProperty: (id: string) => `${BASE()}/media/owner-property/${id}`,
    deleteOwner:     (id: string) => `${BASE()}/media/owner/${id}`,
  },

  // ── Leads ─────────────────────────────────────────────────────────────────
  leads: {
    create:       ()           => `${BASE()}/leads`,
    my:           ()           => `${BASE()}/leads/my`,
    byProperty:   (id: string) => `${BASE()}/leads/property/${id}`,
    updateStatus: (id: string) => `${BASE()}/leads/${id}/status`,
    delete:       (id: string) => `${BASE()}/leads/${id}`,
  },

  // ── Locations (cascade: countries → provinces → cities → suburbs) ─────────
  locations: {
    countries: ()           => `${BASE()}/locations/countries`,
    provinces: (countryId: string) => `${BASE()}/locations/countries/${countryId}/provinces`,
    cities:    (provinceId: string) => `${BASE()}/locations/provinces/${provinceId}/cities`,
    suburbs:   (cityId: string) => `${BASE()}/locations/cities/${cityId}/suburbs`,
    suburbsSearch: () => `${BASE()}/locations/suburbs/search`,
    citiesSearch:  () => `${BASE()}/locations/cities/search`,
  },

  // ── Favourites (server-side) ──────────────────────────────────────────────
  favourites: {
    toggle:    (propertyId: string) => `${BASE()}/favourites/${propertyId}`,
    check:     (propertyId: string) => `${BASE()}/favourites/${propertyId}/check`,
    list:      ()                   => `${BASE()}/favourites`,
  },

  // ── Saved Searches / Property Alerts ─────────────────────────────────────
  alerts: {
    list:   ()           => `${BASE()}/alerts`,
    create: ()           => `${BASE()}/alerts`,
    delete: (id: string) => `${BASE()}/alerts/${id}`,
    toggle: (id: string) => `${BASE()}/alerts/${id}/toggle`,
  },

  // ── Plans & Subscriptions ─────────────────────────────────────────────────
  plans: {
    list:  () => `${BASE()}/plans`,
    byId:  (id: string) => `${BASE()}/plans/${id}`,
  },

  subscriptions: {
    my:           () => `${BASE()}/subscriptions/my`,
    history:      () => `${BASE()}/subscriptions/my/history`,
    listingLimit: () => `${BASE()}/subscriptions/my/listing-limit`,
    create:       () => `${BASE()}/subscriptions`,
    cancel:       (id: string) => `${BASE()}/subscriptions/${id}/cancel`,
  },

  // ── Payments ──────────────────────────────────────────────────────────────
  payments: {
    initiate: () => `${BASE()}/payments/initiate`,
  },

  // ── Owners (private sellers) ──────────────────────────────────────────────
  owners: {
    me:              ()           => `${BASE()}/owners/me`,
    register:        ()           => `${BASE()}/owners/register`,
    plans:           ()           => `${BASE()}/owners/plans`,
    properties:      ()           => `${BASE()}/owners/properties`,
    propertyById:    (id: string) => `${BASE()}/owners/properties/${id}`,
    pay:             (id: string) => `${BASE()}/owners/properties/${id}/pay`,
    leads:           (id: string) => `${BASE()}/owners/properties/${id}/leads`,
    dashboard:       ()           => `${BASE()}/owners/dashboard`,
  },

  // ── Articles / Blog ───────────────────────────────────────────────────────
  articles: {
    list:    ()             => `${BASE()}/articles`,
    bySlug:  (slug: string) => `${BASE()}/articles/${slug}`,
    create:  ()             => `${BASE()}/articles`,
    update:  (id: string)   => `${BASE()}/articles/${id}`,
    delete:  (id: string)   => `${BASE()}/articles/${id}`,
  },

  // ── Services Marketplace ──────────────────────────────────────────────────
  services: {
    list:        ()                   => `${BASE()}/services`,
    byCategory:  (cat: string)        => `${BASE()}/services/category/${cat}`,
    create:      ()                   => `${BASE()}/services`,
    update:      (id: string)         => `${BASE()}/services/${id}`,
  },

  // ── Tools ─────────────────────────────────────────────────────────────────
  tools: {
    bondCalculator:         () => `${BASE()}/tools/bond-calculator`,
    affordabilityCalculator:() => `${BASE()}/tools/affordability-calculator`,
  },

  // ── Feeds (PropData / Entegral / CSV) ────────────────────────────────────
  feeds: {
    list:    ()           => `${BASE()}/feeds`,
    create:  ()           => `${BASE()}/feeds`,
    sync:    (id: string) => `${BASE()}/feeds/${id}/sync`,
    update:  (id: string) => `${BASE()}/feeds/${id}`,
    delete:  (id: string) => `${BASE()}/feeds/${id}`,
    csv:     ()           => `${BASE()}/feeds/upload/csv`,
  },

  // ── Admin ─────────────────────────────────────────────────────────────────
  admin: {
    dashboard:      () => `${BASE()}/admin/dashboard`,
    users:          ()           => `${BASE()}/admin/users`,
    userById:       (id: string) => `${BASE()}/admin/users/${id}`,
    verifyUser:     (id: string) => `${BASE()}/admin/users/${id}/verify`,
    userRole:       (id: string) => `${BASE()}/admin/users/${id}/role`,
    deleteUser:     (id: string) => `${BASE()}/admin/users/${id}`,
    agents:         ()           => `${BASE()}/admin/agents`,
    verifyAgent:    (id: string) => `${BASE()}/admin/agents/${id}/verify`,
    deleteAgent:    (id: string) => `${BASE()}/admin/agents/${id}`,
    properties:     ()           => `${BASE()}/admin/properties`,
    activateProp:   (id: string) => `${BASE()}/admin/properties/${id}/activate`,
    deactivateProp: (id: string) => `${BASE()}/admin/properties/${id}/deactivate`,
    restoreProp:    (id: string) => `${BASE()}/admin/properties/${id}/restore`,
    plans:          ()           => `${BASE()}/admin/plans`,
    createPlan:     ()           => `${BASE()}/admin/plans`,
    updatePlan:     (id: string) => `${BASE()}/admin/plans/${id}`,
    leads:          ()           => `${BASE()}/admin/leads`,
    subscriptions:  ()           => `${BASE()}/admin/subscriptions`,
    payments:       ()           => `${BASE()}/admin/payments`,
    auditLogs:      ()           => `${BASE()}/admin/audit-logs`,
    notifications:  ()           => `${BASE()}/admin/notifications`,
    services:       ()           => `${BASE()}/admin/services`,
  },
};

export const API_BASE_URL = BASE;