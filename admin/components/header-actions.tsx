'use client';

import { logout } from '../lib/actions';
import { Icon } from './icons';
import { SubmitButton } from './submit-button';
import { ThemeSwitch } from './theme-switch';

export function HeaderActions() {
  return (
    <div className="header-actions">
      <ThemeSwitch />
      <form action={logout}>
        <SubmitButton className="logout">
          <Icon name="logout" size={16} />
          Log out
        </SubmitButton>
      </form>
    </div>
  );
}
