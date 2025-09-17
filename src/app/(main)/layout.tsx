

'use client';

import { useState, useRef, type TouchEvent } from 'react';
import { Header } from '@/components/header';
import { MainSidebar } from '@/components/main-sidebar';
import { SidebarProvider, SidebarInset, useSidebar } from '@/components/ui/sidebar';
import ClientOnly from '@/components/client-only';

function SwipeableLayout({ children }: { children: React.ReactNode }) {
  const { isMobile, openMobile, setOpenMobile } = useSidebar();
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const minSwipeDistance = 50;
  const edgeThreshold = 50; // Pixels from the edge to start swipe

  const onTouchStart = (e: TouchEvent) => {
    if (!isMobile) return;
    // Only start tracking if the touch is near the edge of the screen
    if (e.targetTouches[0].clientX < edgeThreshold) {
      touchStartX.current = e.targetTouches[0].clientX;
      touchEndX.current = null; // Reset on new touch
    } else {
      touchStartX.current = null;
    }
  };

  const onTouchMove = (e: TouchEvent) => {
    if (!isMobile || touchStartX.current === null) return;
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const onTouchEnd = () => {
    if (!isMobile || !touchStartX.current || !touchEndX.current) return;
    const distance = touchEndX.current - touchStartX.current;

    // Open sidebar on swipe right from the left edge
    if (distance > minSwipeDistance && !openMobile) {
      setOpenMobile(true);
    }

    // Reset touch coordinates
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd} style={{ minHeight: '100vh', display: 'flex' }}>
      <ClientOnly>
        <MainSidebar />
      </ClientOnly>
      <SidebarInset>
        <Header />
        <main className="flex-1 p-4 sm:p-6 animate-fade-in-very-fast">
            {children}
        </main>
      </SidebarInset>
    </div>
  );
}


export default function MainLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <SwipeableLayout>
        {children}
      </SwipeableLayout>
    </SidebarProvider>
  );
}
