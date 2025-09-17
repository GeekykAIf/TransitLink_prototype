
'use client';

import { SidebarTrigger } from '@/components/ui/sidebar';
import { useLanguage } from '@/context/language-context';
import Link from 'next/link';
import { UserNav } from '@/components/user-nav';
import { Suspense } from 'react';
import { PanelLeft } from 'lucide-react';

export function Header() {
  const { t } = useLanguage();
  
  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between gap-4 border-b bg-background/80 px-4 backdrop-blur-lg sm:px-6">
      <div className="flex items-center gap-2">
        <SidebarTrigger className="md:hidden">
            <PanelLeft />
        </SidebarTrigger>
        <h1 className="text-xl font-semibold">
          Welcome to Transit<span className="text-destructive">Link</span>
        </h1>
      </div>
      <Suspense fallback={null}>
        <UserNav />
      </Suspense>
    </header>
  );
}
