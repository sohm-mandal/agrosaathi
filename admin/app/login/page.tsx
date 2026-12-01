'use client';

import { useState } from 'react';

import { Icon } from '../../components/icons';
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
      <section className="login-hero" aria-hidden="true">
        <div className="brand">
          <span className="mark"><Icon name="crop" size={20} /></span>
          <div>
            <strong>Agro</strong>
            <span>Admin console</span>
          </div>
        </div>
        <div className="hero-copy">
          <h2>Trusted advice for every farmer, in their own language.</h2>
          <p>Review guides, publish videos, and see what farmers need next.</p>
        </div>
        <ul className="hero-points">
          <li><Icon name="review" size={16} /> Review AI drafts before farmers see them</li>
          <li><Icon name="language" size={16} /> Hindi, Punjabi, Marathi, and English</li>
          <li><Icon name="eye" size={16} /> Track reads, questions, and video views</li>
        </ul>
      </section>

      <section className="login-panel">
        <div className="login-top">
          <ThemeSwitch />
        </div>
        <div className="login-card">
          <h1>{sent ? 'Enter your code' : 'Welcome back'}</h1>
          <p className="muted">
            {sent ? `We sent a 6-digit code to ${phone}.` : 'Sign in with the mobile number that was added as an admin.'}
          </p>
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
                Code
                <input
                  className="code-input"
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                />
              </label>
              <button type="submit">Sign in</button>
              <button
                type="button"
                className="ghost"
                onClick={() => {
                  setSent(false);
                  setCode('');
                  setError('');
                }}
              >
                Use a different number
              </button>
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
                <input value={phone} onChange={(event) => setPhone(event.target.value)} autoComplete="tel" placeholder="98765 43210" required />
              </label>
              <button type="submit">Send code</button>
            </form>
          )}
        </div>
      </section>
    </main>
  );
}
