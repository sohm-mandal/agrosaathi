'use client';

import { useState } from 'react';

import { ThemeSwitch } from '../../components/theme-switch';
import { sendCode, verifyCode } from '../../lib/actions';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  return (
    <main className="login-screen">
      <div className="login-top">
        <ThemeSwitch />
      </div>
      <section className="login-card">
        <div className="brand">
          <span className="mark" aria-hidden="true">Ag</span>
          <div>
            <strong>Agro</strong>
            <span>Admin</span>
          </div>
        </div>
        <h1>Sign in</h1>
        <p className="muted">Use the mobile number that was added as an admin.</p>
        {error ? <p className="error">{error}</p> : null}
        {sent ? (
          <form
            className="stack"
            data-pending={pending ? 'true' : undefined}
            onSubmit={async (event) => {
              event.preventDefault();
              setPending(true);
              try {
                const result = await verifyCode(phone, code);
                if (result?.error) setError(result.error);
              } finally {
                setPending(false);
              }
            }}
          >
            <label>
              Code sent to {phone}
              <input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" autoComplete="one-time-code" required />
            </label>
            <button type="submit">Sign in</button>
          </form>
        ) : (
          <form
            className="stack"
            data-pending={pending ? 'true' : undefined}
            onSubmit={async (event) => {
              event.preventDefault();
              setPending(true);
              try {
                const result = await sendCode(phone);
                if (result.error) setError(result.error);
                else {
                  setError('');
                  setSent(true);
                }
              } finally {
                setPending(false);
              }
            }}
          >
            <label>
              Mobile number
              <input value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" required />
            </label>
            <button type="submit">Send code</button>
          </form>
        )}
      </section>
    </main>
  );
}
