'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const LINKS = [
  { href: '/', label: 'Dashboard' },
  { href: '/review', label: 'Review' },
  { href: '/guides', label: 'Guides' },
  { href: '/videos', label: 'Videos' },
  { href: '/crops', label: 'Crops' },
  { href: '/languages', label: 'Languages' },
];

export function SideNav() {
  const path = usePathname();

  return (
    <div className="nav-links">
      {LINKS.map((link) => {
        const active = link.href === '/' ? path === '/' : path.startsWith(link.href);
        return (
          <Link key={link.href} href={link.href} className={active ? 'active' : undefined}>
            {link.label}
          </Link>
        );
      })}
    </div>
  );
}
