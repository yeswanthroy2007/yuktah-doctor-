
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/firebase";
import { SidebarProvider, SidebarInset, SidebarTrigger } from "@/components/ui/sidebar";
import { HospitalSidebar } from "@/components/hospital/hospital-sidebar";
import { Loader2 } from "lucide-react";

export default function HospitalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
    // In a real app, you would also check for a 'hospital' role here,
    // likely stored as a custom claim in the user's token.
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <SidebarProvider>
        <HospitalSidebar />
        <SidebarInset>
            <div className="flex justify-end p-2 sm:hidden">
              <SidebarTrigger />
            </div>
            <main className="min-h-screen p-6 sm:p-8 lg:p-12">
                {children}
            </main>
        </SidebarInset>
    </SidebarProvider>
  );
}
