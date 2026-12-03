import Link from 'next/link';

import { apiJson } from '../../../../lib/api';
import { SubmitButton } from '../../../../components/submit-button';
import { regenerate, retryJob, writeByHand } from '../../../../lib/actions';
import type { GuideDetail } from '../../../../lib/types';
import { RefreshWhileBusy } from './refresh';

export default async function GuideDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const guide = await apiJson<GuideDetail>(`/api/v1/admin/guides/${id}`);
  const busy = guide.jobs.some((job) => job.status === 'QUEUED' || job.status === 'RUNNING');

  return (
    <>
      <RefreshWhileBusy busy={busy} />
      <h1>{guide.sourceTitle ?? guide.code}</h1>
      <p className="muted">{guide.code}{guide.sourceUrl ? ` · ${guide.sourceUrl}` : ''}</p>
      {guide.hasFile ? <iframe title="Source PDF" src={`/source/${guide.id}`} /> : <p>No source file.</p>}

      <h2>Summaries</h2>
      {guide.summaries.map((summary) => (
        <p key={summary.id}>
          {summary.language}: {summary.status} {summary.aiGenerated ? '(AI draft)' : ''}{' '}
          <Link href={`/review/${summary.id}`}>Review</Link>
        </p>
      ))}
      <form action={writeByHand.bind(null, guide.id, 'en')}>
        <SubmitButton className="secondary">Write the English summary by hand</SubmitButton>
      </form>

      <h2>Summarizing jobs</h2>
      <div className="table-wrap">
      <table>
        <thead><tr><th>Language</th><th>Status</th><th>Tries</th><th>Error</th><th></th></tr></thead>
        <tbody>
          {guide.jobs.map((job) => (
            <tr key={job.id}>
              <td>{job.language}</td>
              <td>{job.status}</td>
              <td>{job.attempts}</td>
              <td>{job.lastError}</td>
              <td>
                {job.status === 'FAILED' ? (
                  <form action={retryJob.bind(null, job.id)}><SubmitButton>Retry</SubmitButton></form>
                ) : null}
                {job.language ? (
                  <form action={regenerate.bind(null, guide.id, job.language)}><SubmitButton className="secondary">Regenerate</SubmitButton></form>
                ) : null}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </>
  );
}
