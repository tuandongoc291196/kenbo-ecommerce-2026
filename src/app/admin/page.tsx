import React from 'react';
import { redirect } from 'next/navigation';
import { getAdminFromCookies } from '@/lib/admin-auth';
import AdminDashboardClient from '@/components/AdminDashboardClient';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const admin = await getAdminFromCookies();
  if (!admin) {
    redirect('/admin/login');
  }

  return <AdminDashboardClient currentAdmin={admin} />;
}
