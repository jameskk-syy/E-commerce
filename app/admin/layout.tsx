import React from "react";
import { getCurrentUser } from "@/actions/getCurrentUser";
import NullData from "../components/NullData";
import AdminClientShell from "./AdminClientShell";

export const metadata = {
  title: "Brooklyn Hub Admin Portal",
  description: "Brooklyn Hub Management Dashboard & Analytics",
};

const AdminLayout = async ({ children }: { children: React.ReactNode }) => {
  const currentUser = await getCurrentUser();

  if (!currentUser || currentUser.role !== "ADMIN") {
    return (
      <div className="min-h-screen py-24 flex items-center justify-center bg-surface p-4">
        <div className="max-w-md w-full p-8 bg-white rounded-2xl border border-surface-line shadow-sm text-center">
          <div className="w-12 h-12 rounded-full bg-sale-100 text-sale flex items-center justify-center mx-auto mb-4 text-xl font-bold">
            !
          </div>
          <h2 className="text-xl font-extrabold text-ink mb-2">Access Denied</h2>
          <p className="text-xs text-ink-muted mb-6">
            Administrator credentials (role: ADMIN) are required to access this portal. Please sign in with your authorized admin account.
          </p>
          <a
            href="/login"
            className="inline-block py-2.5 px-6 rounded-xl bg-brand text-white text-xs font-bold hover:bg-brand-800 transition"
          >
            Sign in as Admin
          </a>
        </div>
      </div>
    );
  }

  return (
    <AdminClientShell currentUser={currentUser}>
      {children}
    </AdminClientShell>
  );
};

export default AdminLayout;
