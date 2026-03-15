// src/modules/admin/hooks/useAdminNotifications.ts
// No notifications endpoint in the API

export function useAdminNotifications() {
  return {
    notifications: [],
    meta:          null,
    loading:       false,
    error:         null,
    query:         { page: 1, limit: 20 },
    setQuery:      (_q: unknown) => {},
    refetch:       () => {},
  };
}