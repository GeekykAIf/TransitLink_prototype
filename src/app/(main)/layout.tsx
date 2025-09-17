

'use client';

import { Header } from '@/components/header';
import { MainSidebar } from '@/components/main-sidebar';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
import ClientOnly from '@/components/client-only';

export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <ClientOnly>
        <MainSidebar />
      </ClientOnly>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 sm:p-6 animate-fade-in-very-fast">
            {children}
        </main>
      </SidebarInset>
    </SidebarProvider>
  );
}
