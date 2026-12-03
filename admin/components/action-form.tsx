'use client';

import { useState, type ReactNode } from 'react';

export function ActionForm({
  action,
  children,
  className,
}: {
  action: (formData: FormData) => Promise<{ error?: string } | void>;
  children: ReactNode;
  className?: string;
}) {
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  return (
    <form
      className={className ? `stack ${className}` : 'stack'}
      data-pending={pending ? 'true' : undefined}
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        try {
          const result = await action(new FormData(event.currentTarget));
          setError(result && 'error' in result && result.error ? result.error : '');
        } finally {
          setPending(false);
        }
      }}
    >
      {error ? <p className="error">{error}</p> : null}
      {children}
    </form>
  );
}
