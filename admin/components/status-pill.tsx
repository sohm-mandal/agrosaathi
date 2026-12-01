const TONES: Record<string, string> = {
  PUBLISHED: 'good',
  READY: 'good',
  DONE: 'good',
  IN_REVIEW: 'warn',
  QUEUED: 'info',
  RUNNING: 'info',
  DRAFT: 'neutral',
  ARCHIVED: 'neutral',
  FAILED: 'bad',
};

export function StatusPill({ status }: { status: string | null | undefined }) {
  if (!status) return <span className="pill neutral">None</span>;
  const label = status.replace('_', ' ').toLowerCase();
  return <span className={`pill ${TONES[status] ?? 'neutral'}`}>{label}</span>;
}
