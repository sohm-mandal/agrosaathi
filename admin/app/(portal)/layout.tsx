import Link from 'next/link';
import type { ReactNode } from 'react';

import { ApiFailure, apiJson } from '../../lib/api';
import { logout } from '../../lib/actions';
import type { Me } from '../../lib/types';

export default async function PortalLayout({ children }: { children: ReactNode }) {
  let me: Me;
  try {
    me = await apiJson<Me>('/api/v1/admin/me');
  } catch (error) {
    const message = error instanceof ApiFailure ? error.message : 'The admin API could not be reached.';
    return (
      <main className="main">
        <p className="error">{message}</p>
      </main>
    );
  }

  return (
    <div className="shell">
      <nav className="nav">
        <strong>{me.displayName}</strong>
        <Link href="/">Dashboard</Link>
        <Link href="/review">Review</Link>
        <Link href="/guides">Guides</Link>
        <Link href="/videos">Videos</Link>
        <Link href="/crops">Crops</Link>
        <Link href="/languages">Languages</Link>
        <form action={logout}>
          <button type="submit">Log out</button>
        </form>
      </nav>
      <main className="main">{children}</main>
    </div>
  );
}
