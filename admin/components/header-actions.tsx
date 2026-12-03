'use client';

import { logout } from '../lib/actions';
import { SubmitButton } from './submit-button';
import { ThemeSwitch } from './theme-switch';

export function HeaderActions() {
  return (
    <div className="header-actions">
      <ThemeSwitch />
      <form action={logout}>
        <SubmitButton className="logout">Log out</SubmitButton>
      </form>
    </div>
  );
}
