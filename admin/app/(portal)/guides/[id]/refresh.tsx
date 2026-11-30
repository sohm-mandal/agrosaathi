'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export function RefreshWhileBusy({ busy }: { busy: boolean }) {
  const router = useRouter();
  useEffect(() => {
    if (!busy) return undefined;
    const timer = setInterval(() => router.refresh(), 4000);
    return () => clearInterval(timer);
  }, [busy, router]);
  return null;
}
