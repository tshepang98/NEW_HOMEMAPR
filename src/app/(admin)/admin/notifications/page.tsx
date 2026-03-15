// src/app/(admin)/admin/notifications/page.tsx
// Notifications endpoint does not exist in the API — redirecting to dashboard
import { redirect } from "next/navigation";
export default function AdminNotificationsPage() {
  redirect("/admin");
}