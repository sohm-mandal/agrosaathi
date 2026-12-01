'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Icon, type IconName } from './icons';

const GROUPS: { title: string; links: { href: string; label: string; icon: IconName }[] }[] = [
  {
    title: 'Overview',
    links: [
      { href: '/', label: 'Dashboard', icon: 'dashboard' },
      { href: '/review', label: 'Review', icon: 'review' },
    ],
  },
  {
    title: 'Content',
    links: [
      { href: '/guides', label: 'Guides', icon: 'guide' },
      { href: '/videos', label: 'Videos', icon: 'video' },
    ],
  },
  {
    title: 'Catalog',
    links: [
      { href: '/crops', label: 'Crops', icon: 'crop' },
      { href: '/languages', label: 'Languages', icon: 'language' },
    ],
  },
];

export function SideNav() {
  const path = usePathname();

  return (
    <nav className="nav-links" aria-label="Main">
      {GROUPS.map((group) => (
        <div key={group.title} className="nav-group">
          <span className="nav-group-title">{group.title}</span>
          {group.links.map((link) => {
            const active = link.href === '/' ? path === '/' : path.startsWith(link.href);
            return (
              <Link key={link.href} href={link.href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
                <Icon name={link.icon} />
                {link.label}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
