import type { ReactNode } from 'react';

import { HeaderActions } from '../../components/header-actions';
import { Icon } from '../../components/icons';
import { SideNav } from '../../components/side-nav';
import { ApiFailure, apiJson } from '../../lib/api';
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

  const initial = me.displayName.trim().charAt(0).toUpperCase() || 'A';
  const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' });

  return (
    <div className="shell">
      <aside className="nav">
        <div className="brand">
          <span className="mark" aria-hidden="true">
            <Icon name="crop" size={20} />
          </span>
          <div>
            <strong>Agro</strong>
            <span>Admin console</span>
          </div>
        </div>
        <SideNav />
        <div className="nav-user">
          <span className="avatar" aria-hidden="true">{initial}</span>
          <div>
            <strong>{me.displayName}</strong>
            <span>{me.phone}</span>
          </div>
        </div>
      </aside>
      <div className="workspace">
        <header className="topbar">
          <div className="topbar-text">
            <span className="topbar-label">Content desk</span>
            <span className="topbar-date">{today}</span>
          </div>
          <HeaderActions />
        </header>
        <main className="main">{children}</main>
      </div>
    </div>
  );
}
