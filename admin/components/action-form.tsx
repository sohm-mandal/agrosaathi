'use client';

import { useState, type ReactNode } from 'react';

export function ActionForm({
  action,
  children,
}: {
  action: (formData: FormData) => Promise<{ error?: string } | void>;
  children: ReactNode;
}) {
  const [error, setError] = useState('');

  return (
    <form
      className="stack"
      onSubmit={async (event) => {
        event.preventDefault();
        const result = await action(new FormData(event.currentTarget));
        setError(result && 'error' in result && result.error ? result.error : '');
      }}
    >
      {error ? <p className="error">{error}</p> : null}
      {children}
    </form>
  );
}
