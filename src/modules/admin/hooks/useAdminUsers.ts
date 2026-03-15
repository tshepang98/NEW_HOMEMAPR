import { useEffect, useState, useCallback } from "react";
import * as adminService from "../services/admin.service";
import type { AdminUser, AdminUsersQuery } from "../types/admin.types";
import type { UserRole } from "@/modules/auth/types/auth.types";

export function useAdminUsers(initialQuery?: AdminUsersQuery) {
  const [users,   setUsers]   = useState<AdminUser[]>([]);
  const [meta,    setMeta]    = useState<{ total: number; page: number; limit: number; totalPages: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState<string | null>(null);
  const [query,   setQuery]   = useState<AdminUsersQuery>(initialQuery ?? { page: 1, limit: 20 });

  const fetch = useCallback(async () => {
    setLoading(true); setError(null);
    try {
      const { data } = await adminService.getAdminUsers(query);
      const d = data as unknown as Record<string, unknown>;
      if (d?.success === true) { setUsers(d.data as AdminUser[]); setMeta(d.meta as typeof meta); }
    } catch { setError("Failed to load users"); }
    finally  { setLoading(false); }
  }, [query]);

  useEffect(() => { fetch(); }, [fetch]);

  const deleteUser = async (id: string) => { await adminService.deleteUser(id); fetch(); };
  const verifyUser = async (id: string) => { await adminService.verifyUser(id); fetch(); };
  const changeRole = async (id: string, role: UserRole) => { await adminService.changeUserRole(id, role); fetch(); };

  return { users, meta, loading, error, query, setQuery, refetch: fetch, deleteUser, verifyUser, changeRole };
}