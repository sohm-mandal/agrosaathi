'use client';

import { useState } from 'react';

import { sendCode, verifyCode } from '../../lib/actions';

export default function LoginPage() {
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  return (
    <main className="login stack">
      <h1>Agro admin</h1>
      <p className="muted">Sign in with the mobile number of an admin.</p>
      {error ? <p className="error">{error}</p> : null}
      {sent ? (
        <form
          className="stack"
          onSubmit={async (event) => {
            event.preventDefault();
            const result = await verifyCode(phone, code);
            if (result?.error) setError(result.error);
          }}
        >
          <label>
            Code sent to {phone}
            <input value={code} onChange={(event) => setCode(event.target.value)} inputMode="numeric" required />
          </label>
          <button type="submit">Sign in</button>
        </form>
      ) : (
        <form
          className="stack"
          onSubmit={async (event) => {
            event.preventDefault();
            const result = await sendCode(phone);
            if (result.error) setError(result.error);
            else {
              setError('');
              setSent(true);
            }
          }}
        >
          <label>
            Mobile number
            <input value={phone} onChange={(event) => setPhone(event.target.value)} required />
          </label>
          <button type="submit">Send code</button>
        </form>
      )}
    </main>
  );
}
